"use client"

import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { ArrowRightMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { useEffect, useRef, useState } from "react"
import { useOverlay } from "@lib/hooks/use-overlay"
import { createPortal } from "react-dom"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { Locale } from "@lib/data/locales"

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
  /** univers de marque (libellés localisés résolus côté serveur) */
  maisonItems?: { label: string; href: string }[]
}

// Menu mobile plein écran façon maison de luxe : sections éditoriales,
// items serif géants (cibles tactiles ≥ 56 px), fade-up en cascade.
// PAS de HeadlessUI Transition ici : dans un portal, ses transitions
// n'aboutissent pas (enterFrom appliqué, enterTo jamais, unmount bloqué).
// Bascule CSS déterministe sur `open` + portal vers document.body.
const RAW_SECTIONS = [
  {
    eyebrowKey: "nav.side.boutique",
    items: [
      { labelKey: "common.viewAll", href: "/store" },
      { labelKey: "nav.skincare", href: "/categories/face" },
      { labelKey: "nav.gifts", href: "/categories/gifts" },
      { label: "Time Renew", href: "/categories/time-renew" },
    ],
  },
  {
    eyebrowKey: "nav.side.maison",
    items: [
      { labelKey: "nav.side.maison", href: "/maison" },
      { labelKey: "footer.contact", href: "/contact" },
      { labelKey: "nav.account", href: "/account" },
      { labelKey: "nav.cart", href: "/cart" },
    ],
  },
]

// Delays de cascade (ms) calculés une fois, index global entre sections.
const MENU_SECTIONS = (() => {
  let i = 0
  return RAW_SECTIONS.map((s) => ({
    eyebrowKey: s.eyebrowKey,
    items: s.items.map((it) => ({ ...it, delay: 120 + i++ * 70 })),
  }))
})()

// Cascade d'entrée rejouée à CHAQUE ouverture (le panneau reste monté :
// une animation CSS ne jouerait qu'une fois, au chargement de la page).
const STAGGER =
  "translate-y-2 opacity-0 transition-[opacity,transform] duration-500 ease-luxury group-data-[open=true]/menu:translate-y-0 group-data-[open=true]/menu:opacity-100"

const SideMenu = ({
  regions,
  locales,
  currentLocale,
  maisonItems = [],
}: SideMenuProps) => {
  const t = useT()
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()
  const [open, setOpen] = useState(false)
  // Lien choisi : le contenu du menu s'efface, le panneau reste en place
  // jusqu'à ce que la nouvelle page soit rendue (fermeture au changement de
  // route via useOverlay) — jamais de retour fugace sur l'ancienne page.
  // Garde-fou : fermeture forcée après 900 ms si la page tarde.
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef<number>(0)
  useEffect(() => {
    if (!open) {
      setLeaving(false)
      window.clearTimeout(leaveTimer.current)
    }
  }, [open])
  const navigate = (href: string) => {
    const here = window.location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/"
    if (here === href) {
      setOpen(false)
      return
    }
    setLeaving(true)
    window.clearTimeout(leaveTimer.current)
    leaveTimer.current = window.setTimeout(() => setOpen(false), 900)
  }

  // Le menu est monté dans le header (backdrop-filter) qui crée un
  // containing block : un `fixed inset-0` y serait rogné. Portal → body.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Échap, verrouillage du scroll, piège + restitution du focus, fermeture
  // au changement de route : comportement canonique des calques.
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useOverlay({
    open,
    onClose: () => setOpen(false),
    panelRef,
    initialFocusRef: closeRef,
  })

  return (
    <div className="h-full">
      <div className="flex h-full items-center">
        <button
          type="button"
          data-testid="nav-menu-button"
          onClick={() => setOpen(true)}
          aria-label={t("nav.menu")}
          aria-expanded={open}
          className="relative -ml-3 flex h-11 min-w-[44px] items-center justify-center gap-2.5 px-3 text-2xs font-medium uppercase tracking-caps text-ink transition-colors duration-200 hover:text-gold-deep focus:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft"
        >
          <span className="flex flex-col gap-[4px]" aria-hidden="true">
            <span className="h-px w-[18px] bg-current" />
            <span className="h-px w-[18px] bg-current" />
            <span className="h-px w-[18px] bg-current" />
          </span>
          <span className="hidden xsmall:inline">{t("nav.menu")}</span>
        </button>

        {mounted &&
          createPortal(
            <div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.menu")}
              aria-hidden={!open}
              inert={!open || undefined}
              data-open={open}
              data-testid="nav-menu-popup"
              className={clx(
                "group/menu fixed inset-0 z-[60] flex flex-col bg-ivory-paper text-ink transition-[opacity,transform,visibility] ease-luxury",
                open
                  ? "visible translate-y-0 opacity-100 duration-500"
                  : "invisible -translate-y-3 opacity-0 duration-300"
              )}
            >
              {/* En-tête du panneau */}
              <div className="drawer-header">
                <LocalizedClientLink
                  href="/"
                  onClick={() => navigate("/")}
                  className="drawer-title"
                >
                  Dr Burgener
                </LocalizedClientLink>
                <button
                  ref={closeRef}
                  type="button"
                  data-testid="close-menu-button"
                  onClick={() => setOpen(false)}
                  aria-label={t("common.close")}
                  className="drawer-close"
                >
                  <XMark />
                </button>
              </div>

              {/* Navigation — cascade fade-up */}
              <nav
                className={clx(
                  "drawer-body flex-1 overflow-y-auto pb-8 pt-7 transition-opacity duration-300 ease-luxury",
                  leaving && "opacity-0"
                )}
              >
                {MENU_SECTIONS.map((sec) =>
                  sec.eyebrowKey === "nav.side.maison" && maisonItems.length
                    ? {
                        ...sec,
                        items: [
                          sec.items[0],
                          ...maisonItems.map((m, k) => ({
                            ...m,
                            labelKey: undefined as string | undefined,
                            delay: sec.items[0].delay + (k + 1) * 50,
                          })),
                          ...sec.items.slice(1),
                        ],
                      }
                    : sec
                ).map((section, si) => (
                  <div key={section.eyebrowKey} className={si > 0 ? "mt-9" : ""}>
                    <p
                      className={clx(STAGGER, "mb-4 t-eyebrow")}
                      style={{ transitionDelay: open ? `${60 + si * 60}ms` : "0ms" }}
                    >
                      {t(section.eyebrowKey)}
                    </p>
                    <ul>
                      {section.items.map((item) => {
                        const label = item.label ?? t(item.labelKey!)
                        return (
                          <li
                            key={item.labelKey ?? item.label}
                            className={STAGGER}
                            style={{ transitionDelay: open ? `${item.delay}ms` : "0ms" }}
                          >
                            <LocalizedClientLink
                              href={item.href}
                              onClick={() => navigate(item.href)}
                              className="group flex min-h-[56px] items-center justify-between border-b border-hairline/60 font-display text-title font-light text-ink transition-colors duration-200 hover:text-gold-deep"
                              data-testid={`${(item.labelKey ?? item.label!)
                                .toLowerCase()
                                .replace(/[^a-z]+/g, "-")}-link`}
                            >
                              {label}
                              <ArrowRightMini className="text-gold-soft opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
                            </LocalizedClientLink>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </nav>

              {/* Pied : langue, pays, copyright */}
              <div className="drawer-body border-t border-hairline py-5">
                <div className="flex flex-col">
                  {!!locales?.length && (
                    <div
                      className="flex min-h-[48px] items-center justify-between"
                      onMouseEnter={languageToggleState.open}
                      onMouseLeave={languageToggleState.close}
                    >
                      <LanguageSelect
                        toggleState={languageToggleState}
                        locales={locales}
                        currentLocale={currentLocale}
                      />
                      <ArrowRightMini
                        className={clx(
                          "text-ink-muted transition-transform duration-150",
                          languageToggleState.state ? "-rotate-90" : ""
                        )}
                      />
                    </div>
                  )}
                  <div
                    className="flex min-h-[48px] items-center justify-between"
                    onMouseEnter={countryToggleState.open}
                    onMouseLeave={countryToggleState.close}
                  >
                    {regions && (
                      <CountrySelect
                        toggleState={countryToggleState}
                        regions={regions}
                      />
                    )}
                    <ArrowRightMini
                      className={clx(
                        "text-ink-muted transition-transform duration-150",
                        countryToggleState.state ? "-rotate-90" : ""
                      )}
                    />
                  </div>
                </div>
                <span className="mt-4 block t-label">
                  © {new Date().getFullYear()} Dr Burgener Switzerland
                </span>
              </div>
            </div>,
            document.body
          )}
      </div>
    </div>
  )
}

export default SideMenu
