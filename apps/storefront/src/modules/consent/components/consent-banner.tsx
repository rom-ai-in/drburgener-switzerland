"use client"

import { useEffect, useState } from "react"

import { useT } from "@lib/i18n"
import { acceptAllConsent, rejectAllConsent } from "@lib/consent/store"
import { buttonVariants, clx } from "@modules/common/components/ui"

import PrivacyLink from "./privacy-link"

/**
 * Bandeau de consentement — NON bloquant : aucune capture du focus, pas de
 * verrouillage du défilement, la page reste utilisable. Panneau pleine
 * largeur en bas sur mobile, carte compacte en bas à gauche (à droite en RTL)
 * sur desktop ; toujours AU-DESSUS de la barre d'achat PDP (--bottom-bar).
 * « Tout refuser » et « Tout accepter » ont exactement le même poids visuel
 * (exigence PFPDT / CNIL / EDPB : refuser aussi simple qu'accepter).
 */
export default function ConsentBanner({
  hidden,
  onCustomize,
  onDecided,
}: {
  hidden: boolean
  onCustomize: () => void
  onDecided: () => void
}) {
  const t = useT()
  const [entered, setEntered] = useState(false)
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setEntered(true))
    return () => window.cancelAnimationFrame(id)
  }, [])

  const show = entered && !hidden

  return (
    <section
      role="region"
      aria-labelledby="drb-consent-title"
      aria-describedby="drb-consent-body"
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      data-testid="consent-banner"
      className={clx(
        "fixed inset-x-0 bottom-[var(--bottom-bar,0px)] z-modal border-t border-hairline bg-ivory-paper px-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-6 shadow-[0_-12px_40px_-24px_rgba(17,17,17,0.35)]",
        "transition-[transform,opacity,bottom] duration-500 ease-luxury motion-reduce:transition-none",
        "small:inset-x-auto small:start-6 small:bottom-[calc(var(--bottom-bar,0px)+1.5rem)] small:w-[26rem] small:border small:p-7",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      )}
    >
      <p className="t-eyebrow">{t("consent.eyebrow")}</p>
      <h2 id="drb-consent-title" className="mt-2 font-display text-xl font-light leading-snug text-ink">
        {t("consent.title")}
      </h2>
      <p id="drb-consent-body" className="mt-2 t-meta leading-relaxed">
        {t("consent.body")}{" "}
        <PrivacyLink className="text-ink-soft underline decoration-hairline underline-offset-4 transition-colors duration-300 hover:text-gold-deep hover:decoration-gold-deep" />
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            rejectAllConsent()
            onDecided()
          }}
          className={buttonVariants({ variant: "secondary", size: "small", className: "w-full px-3" })}
          data-testid="consent-reject-all"
        >
          {t("consent.rejectAll")}
        </button>
        <button
          type="button"
          onClick={() => {
            acceptAllConsent()
            onDecided()
          }}
          className={buttonVariants({ variant: "secondary", size: "small", className: "w-full px-3" })}
          data-testid="consent-accept-all"
        >
          {t("consent.acceptAll")}
        </button>
      </div>
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={onCustomize}
          aria-haspopup="dialog"
          className="t-link min-h-[44px]"
          data-testid="consent-customize"
        >
          {t("consent.customize")}
        </button>
      </div>
    </section>
  )
}
