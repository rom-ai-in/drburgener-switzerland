/**
 * Consentement cookies (nLPD suisse + RGPD) — source de vérité unique.
 *
 * Sans directive : importable côté serveur (constantes, script Consent Mode)
 * ET côté client (lecture/écriture du cookie). Toute fonction qui touche
 * `document`/`window` est protégée pour le rendu serveur.
 *
 *  - Cookie first-party `drb_consent` (lisible en JS, SameSite=Lax, 6 mois) :
 *    `{"version":1,"date":"<ISO>","categories":{"necessary":true,"analytics":…,"marketing":…}}`
 *  - Un changement de `CONSENT_VERSION` (nouvelle finalité) redemande le choix.
 *  - Chaque enregistrement émet l'événement `window` « drb:consent »
 *    (`detail` = l'enregistrement) et met à jour Google Consent Mode v2 si —
 *    et seulement si — `window.gtag` existe (posé uniquement quand
 *    NEXT_PUBLIC_GTM_ID est défini, voir ConsentModeDefaults).
 */

export const CONSENT_COOKIE = "drb_consent"
export const CONSENT_VERSION = 1
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182 // ≈ 6 mois
export const CONSENT_EVENT = "drb:consent"
export const CONSENT_OPEN_EVENT = "drb:consent-open"

export type ConsentCategory = "necessary" | "analytics" | "marketing"

export type ConsentCategories = {
  necessary: true
  analytics: boolean
  marketing: boolean
}

export type ConsentRecord = {
  version: number
  date: string
  categories: ConsentCategories
}

type Gtag = (...args: unknown[]) => void

declare global {
  interface Window {
    gtag?: Gtag
    dataLayer?: unknown[]
    __drbGtmLoaded?: boolean
  }
}

const isBrowser = () => typeof document !== "undefined"

function parse(raw: string | null): ConsentRecord | null {
  if (!raw) return null
  try {
    const v = JSON.parse(decodeURIComponent(raw))
    if (!v || v.version !== CONSENT_VERSION || typeof v.categories !== "object") return null
    return {
      version: CONSENT_VERSION,
      date: String(v.date ?? ""),
      categories: {
        necessary: true,
        analytics: v.categories.analytics === true,
        marketing: v.categories.marketing === true,
      },
    }
  } catch {
    return null
  }
}

function rawCookie(): string | null {
  if (!isBrowser()) return null
  const m = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))
  return m ? m[1] : null
}

// Instantané mémorisé sur la valeur brute du cookie : useSyncExternalStore
// exige une référence stable tant que rien n'a changé.
let cachedRaw: string | null | undefined
let cachedRecord: ConsentRecord | null = null

/** Choix enregistré (null = jamais exprimé ou version périmée). */
export function readConsent(): ConsentRecord | null {
  const raw = rawCookie()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedRecord = parse(raw)
  }
  return cachedRecord
}

/** Mapping catégories → signaux Google Consent Mode v2. */
export function consentModeState(c: Pick<ConsentCategories, "analytics" | "marketing">) {
  const a = c.analytics ? "granted" : "denied"
  const m = c.marketing ? "granted" : "denied"
  return {
    analytics_storage: a,
    ad_storage: m,
    ad_user_data: m,
    ad_personalization: m,
    personalization_storage: m,
  }
}

// Cookies Google Analytics / Ads posés après un accord — purgés au retrait.
const TRACKING_COOKIE = /^(_ga|_ga_.*|_gid|_gat.*|_gcl_.*|_fbp|IDE)$/

function purgeTrackingCookies() {
  const names = document.cookie
    .split("; ")
    .map((c) => c.split("=")[0])
    .filter((n) => TRACKING_COOKIE.test(n))
  if (!names.length) return
  const host = window.location.hostname
  const parts = host.split(".")
  const domains = ["", host]
  for (let i = 1; i < parts.length - 1; i++) domains.push("." + parts.slice(i).join("."))
  for (const name of names) {
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ""}`
    }
  }
}

/** Enregistre le choix (cookie 6 mois), notifie l'app et Google Consent Mode. */
export function saveConsent(choice: { analytics: boolean; marketing: boolean }): ConsentRecord {
  const record: ConsentRecord = {
    version: CONSENT_VERSION,
    date: new Date().toISOString(),
    categories: { necessary: true, analytics: !!choice.analytics, marketing: !!choice.marketing },
  }
  if (!isBrowser()) return record

  const previous = readConsent()
  const secure = window.location.protocol === "https:" ? "; Secure" : ""
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(
    JSON.stringify(record)
  )}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secure}`

  // Google Consent Mode v2 : uniquement si la balise a été configurée
  // (window.gtag n'existe pas quand NEXT_PUBLIC_GTM_ID est absent).
  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", consentModeState(record.categories))
    window.dataLayer?.push({ event: "drb_consent_update", drb_consent: record.categories })
  }

  const revoked =
    previous &&
    ((previous.categories.analytics && !record.categories.analytics) ||
      (previous.categories.marketing && !record.categories.marketing))
  if (revoked || (!record.categories.analytics && !record.categories.marketing)) {
    purgeTrackingCookies()
  }

  window.dispatchEvent(new CustomEvent<ConsentRecord>(CONSENT_EVENT, { detail: record }))
  return record
}

export const acceptAllConsent = () => saveConsent({ analytics: true, marketing: true })
export const rejectAllConsent = () => saveConsent({ analytics: false, marketing: false })

/** Rouvre le panneau de préférences (lien « Gérer les cookies »). */
export function openConsentPreferences() {
  if (!isBrowser()) return
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}

export function subscribeConsent(onChange: () => void): () => void {
  if (!isBrowser()) return () => {}
  // focus : un choix fait dans un autre onglet est pris en compte au retour
  window.addEventListener(CONSENT_EVENT, onChange)
  window.addEventListener("focus", onChange)
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange)
    window.removeEventListener("focus", onChange)
  }
}

/**
 * Script inline (dans <head>, AVANT toute balise) : Consent Mode v2 « tout
 * refusé » par défaut, puis réapplication immédiate du choix d'un visiteur
 * qui revient. N'est rendu que si NEXT_PUBLIC_GTM_ID est défini.
 */
export function consentModeDefaultsScript(): string {
  return `(function(){window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',personalization_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',false);try{var m=document.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);if(!m)return;var c=JSON.parse(decodeURIComponent(m[1]));if(!c||c.version!==${CONSENT_VERSION}||!c.categories)return;var a=c.categories.analytics===true?'granted':'denied',k=c.categories.marketing===true?'granted':'denied';gtag('consent','update',{analytics_storage:a,ad_storage:k,ad_user_data:k,ad_personalization:k,personalization_storage:k});}catch(e){}})();`
}

/** Identifiant GTM validé (format GTM-XXXX) — null si absent ou invalide. */
export function gtmId(): string | null {
  const id = process.env.NEXT_PUBLIC_GTM_ID?.trim()
  return id && /^GTM-[A-Z0-9]+$/.test(id) ? id : null
}
