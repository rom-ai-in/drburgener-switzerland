import { consentModeDefaultsScript, gtmId } from "@lib/consent/store"

/**
 * Google Consent Mode v2 — valeurs par défaut « refusé », à placer dans
 * <head> avant toute balise. Composant serveur : ne rend RIEN quand
 * NEXT_PUBLIC_GTM_ID est absent (dev / démo) — pas de dataLayer, pas de gtag.
 */
export default function ConsentModeDefaults() {
  if (!gtmId()) return null
  return (
    <script
      id="drb-consent-defaults"
      dangerouslySetInnerHTML={{ __html: consentModeDefaultsScript() }}
    />
  )
}
