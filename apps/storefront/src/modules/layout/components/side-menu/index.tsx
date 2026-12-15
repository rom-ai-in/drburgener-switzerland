"use client"

import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { ArrowRightMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { Locale } from "@lib/data/locales"

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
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
      { labelKey: "nav.side.maison", href: "/contact" },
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

const SideMenu = ({ regions, locales, currentLocale }: SideMenuProps) => {
  const t = useT()
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()
  const [open, setOpen] = useState(false)

  // Le menu est monté dans le header (backdrop-filter) qui crée un
  // containing block : un `fixed inset-0` y serait rogné. Portal → body.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Échap ferme le menu + verrouille le scroll du body quand il est ouvert.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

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
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              aria-hidden={!open}
              data-testid="nav-menu-popup"
              className={clx(
                "fixed inset-0 z-[60] flex flex-col bg-ivory-paper text-ink transition-all duration-300 ease-luxury",
                open
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-6 opacity-0"
              )}
            >
              {/* En-tête du panneau */}
              <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
                <LocalizedClientLink
                  href="/"
                  onClick={() => setOpen(false)}
                  className="font-display text-base font-medium uppercase tracking-caps-xl text-ink"
                >
                  Dr Burgener
                </LocalizedClientLink>
                <button
                  type="button"
                  data-testid="close-menu-button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 items-center justify-center text-ink-soft transition-colors hover:text-gold-deep"
                >
                  <XMark />
                </button>
              </div>

              {/* Navigation — cascade fade-up */}
              <nav className="flex-1 overflow-y-auto px-6 pb-8 pt-7">
                {MENU_SECTIONS.map((section, si) => (
                  <div key={section.eyebrowKey} className={si > 0 ? "mt-9" : ""}>
                    <p
                      className="animate-fade-up mb-4 text-2xs font-semibold uppercase tracking-caps-xl text-gold-deep"
                      style={{ animationDelay: `${60 + si * 60}ms` }}
                    >
                      {t(section.eyebrowKey)}
                    </p>
                    <ul>
                      {section.items.map((item) => {
                        const label = item.label ?? t(item.labelKey!)
                        return (
                          <li
                            key={item.labelKey ?? item.label}
                            className="animate-fade-up"
                            style={{ animationDelay: `${item.delay}ms` }}
                          >
                            <LocalizedClientLink
                              href={item.href}
                              onClick={() => setOpen(false)}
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
              <div className="border-t border-hairline px-6 py-5">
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
                <span className="mt-4 block text-2xs uppercase tracking-caps-lg text-ink-muted">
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
