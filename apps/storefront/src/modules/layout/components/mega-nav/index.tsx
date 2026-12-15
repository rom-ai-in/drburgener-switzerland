"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { usePathname } from "next/navigation"
import { ReactNode, useCallback, useEffect, useRef, useState } from "react"

export type MegaNavItem = {
  id: string
  href: string
  label: string
  /** panneau rendu côté serveur (colonnes, image…) */
  panel: ReactNode
  /** préfixes de route qui rendent l'entrée « courante » */
  match?: string[]
}

// Intention de survol : on n'ouvre pas un panneau quand la souris ne fait
// que traverser le header ; on ne le ferme pas quand elle glisse en diagonale
// vers le panneau. Entre deux entrées, la bascule est instantanée.
const OPEN_DELAY = 110
const CLOSE_DELAY = 200

const UTILITY_CLASS =
  "text-2xs font-medium uppercase tracking-caps text-ink-soft transition-colors duration-200 hover:text-gold-deep"

/**
 * Méga-navigation desktop pilotée par état (plus de :hover / :focus-within) :
 *  - un clic sur n'importe quel lien ferme le panneau immédiatement (fondu),
 *    et il ne se rouvre pas tant que le pointeur n'a pas quitté le header ;
 *  - fermeture aussi au changement de route, à Échap (focus rendu au
 *    déclencheur), au survol du voile, et quand le focus clavier sort ;
 *  - clavier : Tab ouvre le panneau de l'entrée focalisée, Flèche bas entre
 *    dans le panneau ;
 *  - entrée de la section courante soulignée (aria-current).
 */
export default function MegaNav({ items }: { items: MegaNavItem[] }) {
  const [active, setActive] = useState<string | null>(null)
  const openTimer = useRef<number>(0)
  const closeTimer = useRef<number>(0)
  // après un clic : pas de réouverture avant que le pointeur ne sorte
  const suppressed = useRef(false)
  const triggerRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  // focus rendu au déclencheur par Échap : ne pas rouvrir le panneau
  const skipFocusOpen = useRef(false)
  const pathname = usePathname()

  const clearTimers = () => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
  }

  const closeNow = useCallback(() => {
    clearTimers()
    setActive(null)
  }, [])

  const intent = (id: string) => {
    if (suppressed.current) return
    window.clearTimeout(closeTimer.current)
    window.clearTimeout(openTimer.current)
    if (active) {
      setActive(id)
    } else {
      openTimer.current = window.setTimeout(() => setActive(id), OPEN_DELAY)
    }
  }

  const scheduleClose = () => {
    window.clearTimeout(openTimer.current)
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setActive(null), CLOSE_DELAY)
  }

  // route changée → panneau fermé
  useEffect(() => {
    closeNow()
  }, [pathname, closeNow])

  // Échap
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      const id = active
      closeNow()
      skipFocusOpen.current = true
      triggerRefs.current[id]?.focus()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [active, closeNow])

  useEffect(() => clearTimers, [])

  const onLinkClick = () => {
    suppressed.current = true
    closeNow()
    // le lien cliqué ne doit pas garder le focus (sinon anneau résiduel)
    ;(document.activeElement as HTMLElement | null)?.blur?.()
  }

  const localPath = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/"
  const isCurrent = (item: MegaNavItem) =>
    (item.match ?? [item.href]).some(
      (p) => p !== "/" && (localPath === p || localPath.startsWith(p + "/"))
    )

  return (
    <>
      <nav
        className="hidden h-full small:flex"
        data-testid="desktop-nav"
        onPointerEnter={() => window.clearTimeout(closeTimer.current)}
        onPointerLeave={() => {
          suppressed.current = false
          scheduleClose()
        }}
      >
        {items.map((item, i) => {
          const open = active === item.id
          const current = isCurrent(item)
          return (
            <div
              key={item.id}
              className={clx("flex h-full items-center", i > 0 && "ml-8")}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" || e.pointerType === "pen") intent(item.id)
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  if (active === item.id) scheduleClose()
                }
              }}
            >
              <LocalizedClientLink
                ref={(el: HTMLAnchorElement | null) => {
                  triggerRefs.current[item.id] = el
                }}
                href={item.href}
                onClick={onLinkClick}
                onFocus={(e: React.FocusEvent<HTMLAnchorElement>) => {
                  if (skipFocusOpen.current) {
                    skipFocusOpen.current = false
                    return
                  }
                  if (e.currentTarget.matches(":focus-visible")) {
                    clearTimers()
                    setActive(item.id)
                  }
                }}
                onKeyDown={(e: React.KeyboardEvent<HTMLAnchorElement>) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault()
                    setActive(item.id)
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLElement>(`[data-mega="${item.id}"] a`)
                        ?.focus()
                    )
                  }
                }}
                aria-expanded={open}
                aria-haspopup="true"
                aria-current={current ? "page" : undefined}
                className={clx(
                  UTILITY_CLASS,
                  "flex h-full items-center",
                  (open || current) && "text-gold-deep"
                )}
                data-testid={item.id}
              >
                <span className="relative">
                  {item.label}
                  <span
                    aria-hidden
                    className={clx(
                      "absolute -bottom-2 left-0 h-px w-full origin-left bg-gold-deep transition-transform duration-500 ease-luxury rtl:origin-right",
                      open || current ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </span>
              </LocalizedClientLink>

              <div
                data-mega={item.id}
                data-open={open}
                inert={!open || undefined}
                onClickCapture={(e) => {
                  if ((e.target as Element).closest("a")) onLinkClick()
                }}
                className={clx(
                  "group/mega absolute left-0 right-0 top-full z-header transition-[opacity,transform,visibility] ease-luxury",
                  open
                    ? "visible translate-y-0 opacity-100 duration-500"
                    : "invisible -translate-y-2 opacity-0 duration-300"
                )}
              >
                {item.panel}
              </div>
            </div>
          )
        })}
      </nav>

      {/* Voile sous le header : atténue la page, son survol referme */}
      <div
        aria-hidden
        onPointerEnter={scheduleClose}
        onClick={closeNow}
        className={clx(
          "absolute inset-x-0 top-full z-float hidden h-[100dvh] bg-noir/20 transition-[opacity,visibility] duration-500 ease-luxury small:block",
          active ? "visible opacity-100" : "invisible opacity-0"
        )}
      />
    </>
  )
}
