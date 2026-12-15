"use client"

import { useEffect, useState } from "react"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"

/**
 * Bandeau d'annonce. Desktop : messages alignés, séparés par « · ».
 * Mobile : un message à la fois, fondu toutes les 5 s ; pause au toucher,
 * au survol et au focus (WCAG 2.2.2), aucun défilement si
 * prefers-reduced-motion.
 */
export default function AnnouncementBar({
  messages,
  mobileMessages,
}: {
  messages: string[]
  /** messages courts pour le mobile (une ligne chacun) ; défaut = messages */
  mobileMessages?: string[]
}) {
  const rotating = mobileMessages ?? messages
  const t = useT()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }, [])

  useEffect(() => {
    if (paused || reduced || rotating.length < 2) return
    const id = window.setInterval(() => setI((n) => (n + 1) % rotating.length), 5000)
    return () => window.clearInterval(id)
  }, [paused, reduced, rotating.length])

  return (
    <div className="bg-noir text-champagne" data-testid="announcement-bar">
      {/* desktop */}
      <div className="content-container hidden h-8 items-center justify-center gap-4 whitespace-nowrap text-2xs font-medium uppercase tracking-caps-xl small:flex">
        {messages.map((m, k) => (
          <span key={m} className="flex items-center gap-4">
            {k > 0 && (
              <span className="text-gold-soft" aria-hidden>
                ·
              </span>
            )}
            <span>{m}</span>
          </span>
        ))}
      </div>
      {/* mobile */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        aria-label={paused ? t("announcement.play") : t("announcement.pause")}
        className="relative block h-8 w-full overflow-hidden px-6 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-gold-soft small:hidden"
      >
        {rotating.map((m, k) => (
          <span
            key={m}
            aria-hidden={k !== i}
            className={clx(
              "absolute inset-0 flex items-center justify-center truncate px-6 text-center text-2xs font-medium uppercase tracking-caps transition-opacity duration-500 ease-luxury",
              k === i ? "opacity-100" : "opacity-0"
            )}
          >
            {m}
          </span>
        ))}
      </button>
    </div>
  )
}
