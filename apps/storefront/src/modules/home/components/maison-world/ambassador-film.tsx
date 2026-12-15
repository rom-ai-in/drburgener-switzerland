"use client"

import Image from "next/image"
import { useState } from "react"

import { useT } from "@lib/i18n"

const VIDEO_ID = "fRQoqQ0cLpc"

/**
 * Film de l'ambassadrice — façade légère : poster local + bouton ; le lecteur
 * YouTube (domaine sans cookie) n'est chargé qu'au clic.
 */
export default function AmbassadorFilm() {
  const t = useT()
  const [open, setOpen] = useState(false)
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
        </button>
      )}
    </div>
  )
}
