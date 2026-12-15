"use client"

import { useRef, useState } from "react"

import { useOverlay } from "@lib/hooks/use-overlay"
import { useConsent } from "@lib/hooks/use-consent"
import { useT } from "@lib/i18n"

const VIDEO_ID = "07H6Tdt0z78"

/**
 * Film de la lettre de la fondatrice (YouTube du site actuel) en visionneuse :
 * le lecteur (domaine sans cookie) n'est chargé qu'après le clic.
 */
export default function FounderFilm() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const { has } = useConsent()
  const needsNote = !has("marketing")
  useOverlay({ open, onClose: () => setOpen(false), panelRef })

  return (
    <>
      <span className="flex flex-col items-start gap-y-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="t-link"
          aria-describedby={needsNote ? "drb-founder-consent-note" : undefined}
          data-testid="founder-film"
        >
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden="true">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
          {t("home.founder.film")}
        </button>
        {needsNote && (
          <span id="drb-founder-consent-note" className="t-meta max-w-xs">
            {t("consent.youtubeNote")}
          </span>
        )}
      </span>
      {open && (
        <div
          className="fixed inset-0 z-lightbox flex items-center justify-center bg-noir/90 p-4 small:p-12"
          role="dialog"
          aria-modal="true"
          aria-label={t("home.founder.filmTitle")}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div ref={panelRef} className="relative w-full max-w-5xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("common.close")}
              className="absolute -top-12 right-0 flex h-11 w-11 items-center justify-center text-ivory transition-colors hover:text-gold-soft rtl:left-0 rtl:right-auto"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M3 3l10 10M13 3 3 13" />
              </svg>
            </button>
            <div className="relative aspect-video w-full bg-noir">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                title={t("home.founder.filmTitle")}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
