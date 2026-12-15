"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect, useRef } from "react"

/**
 * Filet de progression de navigation (2 px, or) en haut de la fenêtre.
 *
 * Le rendu serveur d'une page peut prendre quelques centaines de ms : sans
 * retour visuel, un clic paraît « ne rien faire ». Le filet démarre au clic
 * sur un lien interne (après 120 ms — une navigation instantanée ne fait
 * rien clignoter), progresse en ralentissant, puis se complète et s'efface
 * quand le ROUTEUR a changé de page (usePathname/useSearchParams = rendu
 * commité). `location.href` ne convient pas : Next met l'URL à jour dès le
 * clic, avant que la page n'arrive.
 *
 * Navigation programmatique (router.push : pagination, filtres) :
 * `window.dispatchEvent(new Event("drb:navigate"))`.
 */
export default function NavigationProgress() {
  const barRef = useRef<HTMLDivElement>(null)
  const finishRef = useRef<() => void>(() => {})
  const pathname = usePathname()
  const search = useSearchParams()?.toString()

  // page commitée par le routeur → filet complété
  useEffect(() => {
    finishRef.current()
  }, [pathname, search])

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    let active = false
    let value = 0
    let showTimer = 0
    let trickle = 0
    let safety = 0

    const set = (v: number, ms = 300) => {
      value = v
      bar.style.transition = `transform ${ms}ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease`
      bar.style.transform = `scaleX(${v})`
    }

    const finish = () => {
      if (!active) return
      active = false
      window.clearTimeout(showTimer)
      window.clearInterval(trickle)
      window.clearTimeout(safety)
      if (bar.style.opacity === "1") {
        set(1, 200)
        window.setTimeout(() => {
          bar.style.opacity = "0"
          window.setTimeout(() => !active && set(0, 0), 320)
        }, 200)
      } else {
        set(0, 0)
      }
    }

    const start = () => {
      if (active) return
      active = true
      window.clearTimeout(showTimer)
      showTimer = window.setTimeout(() => {
        if (!active) return
        set(0, 0)
        bar.style.opacity = "1"
        requestAnimationFrame(() => active && set(0.25, 400))
        trickle = window.setInterval(() => {
          // approche asymptotique de 92 % : ne paraît jamais « bloqué »
          set(value + (0.92 - value) * 0.12, 400)
        }, 400)
      }, 120)
      safety = window.setTimeout(finish, 8000)
    }

    const onClick = (e: MouseEvent) => {
      // phase de CAPTURE : next/link annule l'événement (preventDefault) dans
      // son propre gestionnaire pour naviguer côté client — on ne peut donc
      // pas s'appuyer sur defaultPrevented.
      if (e.button !== 0) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return
      // lien qui ouvre un calque au lieu de naviguer (ex. loupe de recherche)
      if (a.hasAttribute("data-no-progress")) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      const here = new URL(window.location.href)
      // même page (ou ancre seule) : pas de navigation à signaler
      if (url.pathname === here.pathname && url.search === here.search) return
      start()
    }

    finishRef.current = finish
    const onPop = () => start()
    const onProgrammatic = () => start()

    document.addEventListener("click", onClick, true)
    window.addEventListener("popstate", onPop)
    window.addEventListener("drb:navigate", onProgrammatic)
    return () => {
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("popstate", onPop)
      window.removeEventListener("drb:navigate", onProgrammatic)
      window.clearTimeout(showTimer)
      window.clearInterval(trickle)
      window.clearTimeout(safety)
    }
  }, [])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-progress h-0.5"
    >
      <div
        ref={barRef}
        data-testid="navigation-progress"
        className="h-full origin-left bg-gold-deep rtl:origin-right"
        style={{ transform: "scaleX(0)", opacity: 0 }}
      />
    </div>
  )
}
