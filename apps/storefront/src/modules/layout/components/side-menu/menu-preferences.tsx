"use client"

import { updateRegion } from "@lib/data/cart"
import { updateLocale } from "@lib/data/locale-actions"
import { Locale } from "@lib/data/locales"
import { useLocale, useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import { useParams, usePathname } from "next/navigation"
import { useMemo, useTransition } from "react"

const cap = (s: string) => s.charAt(0).toLocaleUpperCase() + s.slice(1)

/** nom d'une langue dans SA propre langue (« Deutsch », « 日本語 »…) */
const endonym = (code: string) => {
  try {
    const base = code.split("-")[0]
    return cap(new Intl.DisplayNames([code], { type: "language" }).of(base) ?? code)
  } catch {
    return code
  }
}

const Chevron = () => (
  <svg
    aria-hidden
    viewBox="0 0 12 12"
    className="pointer-events-none absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-muted rtl:left-0 rtl:right-auto"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
  >
    <path d="M3 4.5 6 7.5l3-3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SELECT =
  "h-12 w-full cursor-pointer appearance-none border-b border-hairline bg-transparent pr-6 text-body text-ink outline-none transition-colors duration-200 focus-visible:border-gold-soft disabled:cursor-wait disabled:opacity-60 rtl:pl-6 rtl:pr-0"

/**
 * Préférences du menu mobile : langue + pays de livraison.
 * Sélecteurs NATIFS (le sélecteur du système sur iOS/Android est la
 * meilleure ergonomie tactile, accessible d'office) — remplace les listes
 * du starter qui ne s'ouvraient qu'au survol de la souris (inutilisables
 * au doigt).
 */
export default function MenuPreferences({
  locales,
  currentLocale,
  regions,
}: {
  locales: Locale[] | null
  currentLocale: string | null
  regions: HttpTypes.StoreRegion[] | null
}) {
  const t = useT()
  const uiLocale = useLocale()
  const { countryCode } = useParams() as { countryCode: string }
  const pathname = usePathname()
  const [pendingLocale, startLocale] = useTransition()
  const [pendingRegion, startRegion] = useTransition()

  const countries = useMemo(() => {
    let names: Intl.DisplayNames | null = null
    try {
      names = new Intl.DisplayNames([uiLocale], { type: "region" })
    } catch {}
    return (regions ?? [])
      .flatMap((r) => r.countries ?? [])
      .filter((c) => !!c.iso_2)
      .map((c) => ({
        code: c.iso_2!,
        label: names?.of(c.iso_2!.toUpperCase()) ?? c.display_name ?? c.iso_2!,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, uiLocale))
  }, [regions, uiLocale])

  const activeLocale =
    locales?.find((l) => l.code.toLowerCase() === (currentLocale ?? uiLocale).toLowerCase())
      ?.code ?? uiLocale

  return (
    <div className="grid grid-cols-2 gap-x-6">
      {!!locales?.length && (
        <label className="relative block">
          <span className="t-label">{t("layout.language")}</span>
          <select
            className={SELECT}
            value={activeLocale}
            disabled={pendingLocale}
            data-testid="menu-language-select"
            onChange={(e) => {
              const code = e.target.value
              startLocale(async () => {
                await updateLocale(code)
                // rechargement complet : lang/dir (RTL) réappliqués au <head>
                window.location.reload()
              })
            }}
          >
            {locales.map((l) => (
              <option key={l.code} value={l.code}>
                {endonym(l.code)}
              </option>
            ))}
          </select>
          <Chevron />
        </label>
      )}
      {countries.length > 0 && (
        <label className="relative block">
          <span className="t-label">{t("nav.shippingTo")}</span>
          <select
            className={SELECT}
            value={countryCode}
            disabled={pendingRegion}
            data-testid="menu-country-select"
            onChange={(e) => {
              const code = e.target.value
              const rest = pathname.split(`/${countryCode}`)[1] ?? ""
              startRegion(async () => {
                await updateRegion(code, rest)
              })
            }}
          >
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <Chevron />
        </label>
      )}
    </div>
  )
}
