"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { useT } from "@lib/i18n"
import { CONSENT_OPEN_EVENT } from "@lib/consent/store"
import { useConsent } from "@lib/hooks/use-consent"

import ConsentBanner from "./consent-banner"
import ConsentPreferences from "./consent-preferences"
import GtmLoader from "./gtm-loader"

/**
 * Point de montage unique (layout racine) : bandeau tant qu'aucun choix
 * n'est enregistré, dialogue de préférences (rouvrable via l'événement
 * « drb:consent-open » — lien du pied de page), chargeur GTM conditionnel.
 * Monté AVANT <main> : premiers arrêts de tabulation de la page.
 */
export default function ConsentRoot() {
  const t = useT()
  const { ready, consent } = useConsent()
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [status, setStatus] = useState("")
  const timer = useRef<number>(undefined)

  useEffect(() => {
    const open = () => setPrefsOpen(true)
    window.addEventListener(CONSENT_OPEN_EVENT, open)
    return () => {
      window.removeEventListener(CONSENT_OPEN_EVENT, open)
      window.clearTimeout(timer.current)
    }
  }, [])

  const onSaved = useCallback(() => {
    setPrefsOpen(false)
    setStatus(t("consent.saved"))
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(""), 4000)
  }, [t])

  const showBanner = ready && !consent

  return (
    <>
      {/* région live : l'apparition du bandeau est annoncée sans voler le focus */}
      <div aria-live="polite">
        {showBanner && (
          <ConsentBanner
            hidden={prefsOpen}
            onCustomize={() => setPrefsOpen(true)}
            onDecided={onSaved}
          />
        )}
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
      <ConsentPreferences
        open={prefsOpen}
        consent={consent}
        onClose={() => setPrefsOpen(false)}
        onSaved={onSaved}
      />
      <GtmLoader />
    </>
  )
}
