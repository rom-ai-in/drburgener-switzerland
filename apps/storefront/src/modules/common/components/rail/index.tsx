"use client"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"
import { ReactNode, useCallback, useEffect, useRef, useState } from "react"

/**
 * Carrousel horizontal canonique (sous-catégories, produits, univers).
 * - Mobile : défilement natif au doigt, aimantation (scroll-snap), le rail
 *   déborde jusqu'au bord de l'écran (le contenu suivant « dépasse » : on
 *   comprend qu'il y a une suite).
 * - Desktop : flèches fines précédent / suivant, masquées aux extrémités.
 * Les enfants directs sont les éléments du rail (largeur fixée par l'appelant).
 */
export default function Rail({
  children,
  label,
  className,
  itemsClassName,
  "data-testid": testId,
}: {
  children: ReactNode
  label?: string
  className?: string
  itemsClassName?: string
  "data-testid"?: string
}) {
  const t = useT()
  const ref = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const x = Math.abs(el.scrollLeft) // RTL : scrollLeft négatif
    setEdges({ start: x <= 2, end: x >= max - 2 })
  }, [])

  useEffect(() => {
    measure()
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [measure])

  const page = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.85, behavior: "smooth" })
  }

  const arrow = (dir: 1 | -1, hidden: boolean) => (
    <button
      type="button"
      onClick={() => page(dir)}
      aria-label={dir < 0 ? t("store.pagination.prev") : t("store.pagination.next")}
      tabIndex={hidden ? -1 : 0}
      className={clx(
        "absolute top-1/2 z-raised hidden h-11 w-11 -translate-y-1/2 items-center justify-center border border-hairline bg-ivory-paper/95 text-ink shadow-[0_8px_24px_-12px_rgba(20,17,12,0.2)] transition-[opacity,color,border-color] duration-300 ease-luxury hover:border-gold-deep hover:text-gold-deep small:flex",
        dir < 0 ? "left-0 -translate-x-1/2 rtl:left-auto rtl:right-0 rtl:translate-x-1/2" : "right-0 translate-x-1/2 rtl:left-0 rtl:right-auto rtl:-translate-x-1/2",
        hidden && "pointer-events-none opacity-0"
      )}
    >
      <svg viewBox="0 0 16 16" className={clx("h-4 w-4", dir < 0 ? "rtl:rotate-180" : "rotate-180 rtl:rotate-0")} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
        <path d="M10 3 5 8l5 5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )

  return (
    <div className={clx("relative", className)} data-testid={testId}>
      <ul
        ref={ref}
        onScroll={measure}
        aria-label={label}
        className={clx(
          "no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-x-3 overflow-x-auto overscroll-x-contain px-6 small:mx-0 small:scroll-px-0 small:gap-x-6 small:px-0",
          itemsClassName
        )}
      >
        {children}
      </ul>
      {arrow(-1, edges.start)}
      {arrow(1, edges.end)}
    </div>
  )
}
