"use client"

import { useEffect, useRef, useState } from "react"

import { useT } from "@lib/i18n"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Film vertical de soin (cabine, Lausanne) relié à son produit.
 * - lecture muette en boucle seulement quand la carte est visible
 *   (IntersectionObserver) : pas de bande passante hors écran ;
 * - `prefers-reduced-motion` : pas de lecture automatique (poster) ;
 * - bouton lecture / pause toujours présent (WCAG 2.2.2, > 5 s d'animation).
 */
export default function FilmCard({
  src,
  poster,
  href,
  name,
  caption,
  cta,
}: {
  src: string
  poster: string
  href: string
  name: string
  caption: string
  cta: string
}) {
  const t = useT()
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const userPaused = useRef(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      userPaused.current = true
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) {
          v.play().catch(() => undefined)
        } else if (!entry.isIntersecting) {
          v.pause()
        }
      },
      { threshold: 0.55 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) {
      userPaused.current = false
      v.play().catch(() => undefined)
    } else {
      userPaused.current = true
      v.pause()
    }
  }

  return (
    <figure className="group">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-deep">
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={caption}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-noir/45 to-transparent"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t("home.films.pause") : t("home.films.play")}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border border-ivory/60 bg-noir/35 text-ivory backdrop-blur-sm transition-colors duration-300 ease-luxury hover:bg-noir/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-soft rtl:left-3 rtl:right-auto"
        >
          {playing ? (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <rect x="3.5" y="2.5" width="3" height="11" />
              <rect x="9.5" y="2.5" width="3" height="11" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
              <path d="M4 2.5v11l9-5.5z" />
            </svg>
          )}
        </button>
      </div>
      <figcaption className="mt-5">
        <p className="t-product-name">{name}</p>
        <p className="t-meta mt-1">{caption}</p>
        <LocalizedClientLink href={href} className="t-link mt-3">
          {cta}
        </LocalizedClientLink>
      </figcaption>
    </figure>
  )
}
