"use client"

import {
  createElement,
  type ElementType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"

/**
 * Système de scroll-reveal — standard luxe (Apple / Louis Vuitton) :
 *
 * - IntersectionObserver one-shot (unobserve après tir) : jamais de
 *   ré-animation au scroll descendant, la liste de l'observer rétrécit
 *   au fur et à mesure que la page est consommée ;
 * - opacity + transform uniquement : compositing GPU, zéro layout/paint
 *   pour les voisins, 60 fps garanti ;
 * - cubic-bezier(0.22, 1, 0.36, 1) (ease-luxury), 600 ms — un élément
 *   qui entre dans le viewport ease toujours en sortie ;
 * - rootMargin « 0px 0px -10% 0px » : l'animation se déclenche quand
 *   l'élément est ~10 % DANS le viewport, pas au pixel du fold où personne
 *   ne regarde ;
 * - prefers-reduced-motion : contenu immédiatement visible (garde JS + CSS) ;
 * - sans JS : override <noscript> dans le layout racine — les éléments
 *   [data-reveal] restent visibles (le contenu ne meurt jamais).
 *
 * Reveal      → bloc unique (section, titre, colonne) ; `delay` en ms pour
 *               orchestrer une vague entre blocs voisins.
 * RevealGroup → conteneur : les enfants DIRECTS montent en cascade de 70 ms
 *               (CSS .reveal-stagger, plafonnée à 420 ms — vague, pas
 *               métronome). Une seule entrée par conteneur : jamais le
 *               conteneur ET ses enfants en même temps.
 */

type Variant = "up" | "fade" | "scale"

const HIDDEN: Record<Variant, string> = {
  up: "opacity-0 translate-y-6",
  fade: "opacity-0",
  scale: "opacity-0 scale-[0.985]",
}

const SHOWN: Record<Variant, string> = {
  up: "opacity-100 translate-y-0",
  fade: "opacity-100",
  scale: "opacity-100 scale-100",
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return reduced
}

/** IntersectionObserver one-shot — true dès que l'élément est entré.
 *
 *  Filet de sécurité : un scroll RAPIDE peut « sauter par-dessus » un
 *  élément entre deux échantillons d'IO (l'élément repose alors au-dessus
 *  du viewport, IO ne tire jamais). Un listener scroll (rAF-throttlé,
 *  passif) révèle tout élément déjà passé — plus de section blanche. */
function useOnceInView(reduced: boolean) {
  const ref = useRef<any>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (reduced) {
      setShown(true)
      return
    }
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true)
      return
    }

    let io: IntersectionObserver | null = null
    let raf = 0
    let disposed = false

    const finish = () => {
      if (disposed) return
      disposed = true
      setShown(true)
      io?.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }

    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        // L'élément est-il déjà au-dessus du viewport (sauté) ?
        if (el.getBoundingClientRect().bottom < 0) finish()
      })
    }

    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            finish()
            return
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    )
    io.observe(el)

    // Contrôle initial : scroll restauré / navigation par ancre.
    if (el.getBoundingClientRect().bottom < 0) {
      finish()
      return
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)

    return () => {
      disposed = true
      io?.disconnect()
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reduced])

  return { ref, shown }
}

type RevealProps = {
  children: ReactNode
  variant?: Variant
  /** Décalage en ms — cascade entre blocs voisins (titre puis copie…). */
  delay?: number
  className?: string
  as?: ElementType
} & Record<string, unknown>

export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
  as = "div",
  ...rest
}: RevealProps) {
  const reduced = usePrefersReducedMotion()
  const { ref, shown } = useOnceInView(reduced)
  const visible = reduced || shown

  return createElement(
    as,
    {
      ...rest,
      ref,
      "data-reveal": "",
      className: [
        "transition-[opacity,transform] duration-[600ms] ease-luxury",
        "motion-reduce:transition-none",
        visible ? SHOWN[variant] : HIDDEN[variant],
        className,
      ]
        .join(" ")
        .trim(),
      style:
        visible && delay > 0
          ? { transitionDelay: `${delay}ms`, ...(rest.style as object) }
          : ((rest.style as object) ?? undefined),
    },
    children
  )
}

type RevealGroupProps = {
  children: ReactNode
  className?: string
  as?: ElementType
} & Record<string, unknown>

/**
 * Conteneur de groupe : les enfants directs montent en cascade (CSS
 * `.reveal-stagger` dans globals.css — 70 ms par enfant, plafond 420 ms).
 * Le trigger observe le CONTENEUR une fois, pas chaque enfant.
 */
export function RevealGroup({
  children,
  className = "",
  as = "div",
  ...rest
}: RevealGroupProps) {
  const reduced = usePrefersReducedMotion()
  const { ref, shown } = useOnceInView(reduced)
  const visible = reduced || shown

  return createElement(
    as,
    {
      ...rest,
      ref,
      "data-reveal": "",
      className: `reveal-stagger ${visible ? "is-revealed" : ""} ${className}`.trim(),
    },
    children
  )
}
