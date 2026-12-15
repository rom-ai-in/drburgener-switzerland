"use client"

import { useCallback, useSyncExternalStore } from "react"

import {
  acceptAllConsent,
  openConsentPreferences,
  readConsent,
  rejectAllConsent,
  saveConsent,
  subscribeConsent,
  type ConsentCategory,
  type ConsentRecord,
} from "@lib/consent/store"

// Au rendu serveur et pendant l'hydratation, le choix est « inconnu »
// (undefined) : les pages sont statiques/ISR, le cookie n'est lu qu'au client
// → aucun écart d'hydratation, aucun flash du bandeau pour un visiteur connu.
const getServerSnapshot = (): ConsentRecord | null | undefined => undefined

/**
 * État du consentement cookies + actions.
 *
 *   const { ready, consent, has, acceptAll, rejectAll, save, openPreferences } = useConsent()
 *   if (has("marketing")) …
 *
 * Hors React : `window.addEventListener("drb:consent", e => e.detail)`.
 */
export function useConsent() {
  const consent = useSyncExternalStore<ConsentRecord | null | undefined>(
    subscribeConsent,
    readConsent,
    getServerSnapshot
  )
  const has = useCallback(
    (category: ConsentCategory) =>
      category === "necessary" ? true : consent?.categories[category] === true,
    [consent]
  )
  return {
    /** false tant que le cookie n'a pas été lu (SSR / hydratation) */
    ready: consent !== undefined,
    /** null = aucun choix exprimé (le bandeau s'affiche) */
    consent: consent ?? null,
    has,
    acceptAll: acceptAllConsent,
    rejectAll: rejectAllConsent,
    save: saveConsent,
    openPreferences: openConsentPreferences,
  }
}

export default useConsent
