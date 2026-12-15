"use client"

import { useEffect, useRef, useState } from "react"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"

/**
 * Vidéo d'ambiance muette en boucle : lecture seulement à l'écran
 * (IntersectionObserver), aucune lecture automatique si
 * prefers-reduced-motion, bouton lecture/pause 44 px (WCAG 2.2.2).
 */
export default function AmbientVideo({
  src,
  poster,
  label,
  className,
}: {
  src: string
  poster: string
  label: string
  className?: string
}) {
  const t = useT()
  const ref = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      userPaused.current = true
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !userPaused.current) v.play().catch(() => undefined)
        else if (!e.isIntersecting) v.pause()
      },
      { threshold: 0.4 }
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
    <div className={clx("relative overflow-hidden bg-ivory-deep", className)}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 h-full w-full object-cover"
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
  )
}
