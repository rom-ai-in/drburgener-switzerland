"use client"

import { useEffect } from "react"

import { gtmId } from "@lib/consent/store"
import { useConsent } from "@lib/hooks/use-consent"

const GTM_ID = gtmId()

/**
 * Chargeur Google Tag Manager — double verrou :
 *  1. NEXT_PUBLIC_GTM_ID défini (format GTM-XXXX) — sinon RIEN n'est chargé ;
 *  2. le visiteur a accordé « mesure d'audience » OU « marketing ».
 * Les signaux Consent Mode v2 (défaut refusé + mise à jour) sont posés par
 * ConsentModeDefaults (<head>) et saveConsent ; GTM les respecte par balise.
 * Une seule injection par session de page (window.__drbGtmLoaded).
 */
export default function GtmLoader() {
  const { consent } = useConsent()
  const granted = !!consent && (consent.categories.analytics || consent.categories.marketing)

  useEffect(() => {
    if (!GTM_ID || !granted || window.__drbGtmLoaded) return
    window.__drbGtmLoaded = true
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })
    const s = document.createElement("script")
    s.async = true
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`
    document.head.appendChild(s)
  }, [granted])

  return null
}
