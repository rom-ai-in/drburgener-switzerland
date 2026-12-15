"use client"

import { usePathname } from "next/navigation"
import { RefObject, useEffect, useRef } from "react"

/**
 * Comportement canonique de TOUT calque modal du site (menu mobile, recherche,
 * filtres, visionneuse…) — une seule implémentation, mêmes règles partout :
 *
 *  - Échap ferme (uniquement le calque du dessus si plusieurs sont empilés) ;
 *  - verrouillage du défilement de la page (compteur partagé : deux calques
 *    empilés ne se déverrouillent pas l'un l'autre ; `scrollbar-gutter: stable`
 *    sur <html> évite le saut de mise en page de la barre de défilement) ;
 *  - focus déplacé dans le panneau à l'ouverture, piégé (Tab / Maj+Tab
 *    bouclent dans le panneau), rendu au déclencheur à la fermeture ;
 *  - fermeture automatique quand la route change (lien cliqué, retour
 *    navigateur…) : on n'atterrit jamais sur une nouvelle page menu ouvert.
 */

type Options = {
  open: boolean
  onClose: () => void
  /** panneau qui reçoit et piège le focus */
  panelRef: RefObject<HTMLElement | null>
  /** élément à focaliser à l'ouverture (défaut : premier focusable du panneau) */
  initialFocusRef?: RefObject<HTMLElement | null>
  /** délai avant de focaliser (laisser la transition d'entrée démarrer) */
  focusDelay?: number
  lockScroll?: boolean
  trapFocus?: boolean
  closeOnRouteChange?: boolean
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// pile des calques ouverts (Échap ne ferme que le dernier ouvert)
const stack: symbol[] = []
let scrollLocks = 0

function lock() {
  if (scrollLocks++ === 0) document.documentElement.classList.add("overlay-lock")
}
function unlock() {
  scrollLocks = Math.max(0, scrollLocks - 1)
  if (scrollLocks === 0) document.documentElement.classList.remove("overlay-lock")
}

export function useOverlay({
  open,
  onClose,
  panelRef,
  initialFocusRef,
  focusDelay = 60,
  lockScroll = true,
  trapFocus = true,
  closeOnRouteChange = true,
}: Options) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const pathname = usePathname()
  const lastPath = useRef(pathname)
  const navigatedRef = useRef(false)

  // Changement de route → fermeture (sans rendre le focus à l'ancien déclencheur)
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    if (closeOnRouteChange && open) {
      navigatedRef.current = true
      onCloseRef.current()
    }
  }, [pathname, open, closeOnRouteChange])

  useEffect(() => {
    if (!open) return
    const id = Symbol("overlay")
    stack.push(id)
    const opener = document.activeElement as HTMLElement | null
    navigatedRef.current = false
    if (lockScroll) lock()

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const target =
        initialFocusRef?.current ?? panel.querySelector<HTMLElement>(FOCUSABLE)
      ;(target ?? panel).focus({ preventScroll: true })
    }, focusDelay)

    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== id) return
      if (e.key === "Escape") {
        e.stopPropagation()
        onCloseRef.current()
        return
      }
      if (e.key !== "Tab" || !trapFocus) return
      const panel = panelRef.current
      if (!panel) return
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !panel.contains(active))) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", onKey)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener("keydown", onKey)
      const i = stack.indexOf(id)
      if (i >= 0) stack.splice(i, 1)
      if (lockScroll) unlock()
      // focus rendu au déclencheur — sauf après une navigation (la nouvelle
      // page prend le relais, on ne ramène pas l'utilisateur dans le header)
      if (!navigatedRef.current && opener && document.contains(opener)) {
        opener.focus({ preventScroll: true })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
}

export default useOverlay
