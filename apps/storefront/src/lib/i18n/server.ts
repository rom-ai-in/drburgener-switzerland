import { cookies, headers } from "next/headers"

import { translate, type TFunc } from "./core"

/**
 * Locales supportées → valeur BCP-47 posée dans le cookie `_medusa_locale`.
 */
const SUPPORTED: [string, string][] = [
  ["fr", "fr-FR"],
  ["de", "de-DE"],
  ["it", "it-IT"],
  ["es", "es-ES"],
  ["pt", "pt-PT"],
  ["ar", "ar"],
  ["zh", "zh"],
  ["ja", "ja"],
  ["ko", "ko"],
  ["en", "en-US"],
]

/** Détecte la locale depuis l'en-tête `accept-language` (sans cookie). */
export function detectFromAcceptLanguage(acceptLanguage: string): string | null {
  const candidates = acceptLanguage
    .split(",")
    .map((s) => s.split(";")[0].trim().toLowerCase())
    .filter(Boolean)
  for (const cand of candidates) {
    const base = cand.split("-")[0]
    const hit = SUPPORTED.find(([p]) => p === base)
    if (hit) return hit[1]
  }
  return null
}

/**
 * Locale résolue : cookie `_medusa_locale` (posée par le LocaleSwitcher),
 * sinon détection navigateur via `accept-language`, sinon anglais.
 * Utilisée par le layout racine ET getServerT — une seule source de vérité.
 */
export async function resolveLocale(): Promise<string> {
  try {
    const cookieStore = await cookies()
    const cookieLocale = cookieStore.get("_medusa_locale")?.value
    if (cookieLocale) return cookieLocale
    const h = await headers()
    return detectFromAcceptLanguage(h.get("accept-language") || "") ?? "en-US"
  } catch {
    // Contexte sans requête (build statique) → anglais par défaut.
    return "en-US"
  }
}

/**
 * Traducteur pour les composants serveur.
 *
 *   const t = await getServerT()
 *   t("store.title")
 */
export async function getServerT(): Promise<TFunc> {
  const locale = await resolveLocale()
  return (key, vars) => translate(locale, key, vars)
}

/** Variante synchrone quand la locale est déjà connue (props, contexte). */
export function serverT(locale: string | null | undefined): TFunc {
  return (key, vars) => translate(locale, key, vars)
}