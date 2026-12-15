"use client"

import { clx } from "@modules/common/components/ui"
import { ReactNode, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

/**
 * Barre d'action fixée en bas d'écran (barre d'achat PDP desktop & mobile).
 *
 * Règles de composition :
 *  - rendue dans un PORTAIL sur <body> : un ancêtre `sticky`, `transform`,
 *    `filter` ou `z-index` crée un contexte d'empilement qui enfermerait son
 *    z-index (bug : la barre passait derrière les visuels « Poursuivre la
 *    découverte » rendus plus bas dans la page) ;
 *  - couche `z-bottom-bar` : au-dessus de tout le contenu de page, sous le
 *    header (z-header) et sous les calques modaux (z-overlay) ;
 *  - publie sa hauteur dans `--bottom-bar` sur <html> quand elle est
 *    visible : la page réserve cet espace en bas (le pied de page n'est
 *    jamais masqué) et les éléments flottants (pastille livraison offerte)
 *    se placent au-dessus.
 */
export default function BottomBar({
  visible,
  className,
  children,
  "data-testid": testId,
}: {
  visible: boolean
  className?: string
  children: ReactNode
  "data-testid"?: string
}) {
  const [mounted, setMounted] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const publish = () => {
      // une seule barre visible à la fois (desktop OU mobile) : celle qui
      // est affichée publie sa hauteur (offsetParent est toujours null sur
      // un élément fixed → on teste display)
      const shown = visible && getComputedStyle(el).display !== "none"
      if (shown) root.style.setProperty("--bottom-bar", `${el.offsetHeight}px`)
      else if (el.dataset.published === "1") root.style.removeProperty("--bottom-bar")
      el.dataset.published = shown ? "1" : "0"
    }
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    window.addEventListener("resize", publish)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", publish)
      if (el.dataset.published === "1") root.style.removeProperty("--bottom-bar")
    }
  }, [visible, mounted])

  if (!mounted) return null

  return createPortal(
    <div
      ref={ref}
      data-testid={testId}
      aria-hidden={!visible}
      inert={!visible || undefined}
      className={clx(
        "fixed inset-x-0 bottom-0 z-bottom-bar border-t border-hairline bg-ivory-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-[transform,opacity] duration-500 ease-luxury",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0",
        className
      )}
    >
      {children}
    </div>,
    document.body
  )
}
