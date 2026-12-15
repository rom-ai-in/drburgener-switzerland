"use client"

import Image from "next/image"
import { useState } from "react"

import { useT } from "@lib/i18n"
import { useConsent } from "@lib/hooks/use-consent"

const VIDEO_ID = "fRQoqQ0cLpc"

/**
 * Film de l'ambassadrice — façade légère : poster local + bouton ; le lecteur
 * YouTube (domaine sans cookie) n'est chargé qu'au clic.
 *
 * Consentement : aucun contenu YouTube n'est chargé sans action. Le clic vaut
 * accord explicite POUR CE FILM uniquement (non mémorisé, ne modifie pas le
 * choix global). Tant que « marketing » n'est pas accordé, une mention sous
 * le bouton prévient que la lecture passe par YouTube (Google).
 */
export default function AmbassadorFilm() {
  const t = useT()
  const { has } = useConsent()
  const [open, setOpen] = useState(false)
  const needsNote = !has("marketing")
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-noir">
      {open ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={t("home.world.ambPlay")}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t("home.world.ambPlay")}
          aria-describedby={needsNote ? "drb-amb-consent-note" : undefined}
          className="group absolute inset-0 block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-soft"
        >
          <Image
            src="/media/films/jasmine-cammarota.webp"
            alt=""
            fill
            quality={75}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-900 ease-out group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-noir/20 transition-colors duration-300 group-hover:bg-noir/30" aria-hidden="true" />
          <span
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/70 bg-noir/35 text-ivory backdrop-blur-sm transition-transform duration-300 ease-luxury group-hover:scale-110"
            aria-hidden="true"
          >
            <svg viewBox="0 0 16 16" className="ml-1 h-5 w-5" fill="currentColor">
              <path d="M4 2.5v11l9-5.5z" />
            </svg>
          </span>
          {needsNote && (
            <span
              id="drb-amb-consent-note"
              className="absolute inset-x-0 bottom-0 block bg-noir/70 px-4 py-2.5 text-center text-xs leading-snug text-ivory"
            >
              {t("consent.youtubeNote")}
            </span>
          )}
        </button>
      )}
    </div>
  )
}
