"use client"

import { useEffect, useMemo, useState } from "react"

import { useT } from "@lib/i18n"
import type { SpaPartner } from "@lib/content/editorial/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"

/**
 * « Trouvez votre spa par pays » (site actuel) : puces de filtre (défilement
 * horizontal au doigt sur mobile), puis partenaires groupés par pays ; chaque
 * carte mène à la page du spa (`/maison/spas/<slug>`).
 * Filtre partageable : `?country=<countrySlug>` (pays anglais en kebab-case,
 * identique dans les 10 langues) — lu au montage, réécrit au clic.
 */
export default function SpaFinder({
  partners,
  discoverLabel,
}: {
  partners: SpaPartner[]
  discoverLabel?: string
}) {
  const t = useT()
  const [country, setCountry] = useState<string | null>(null)
  const groups = useMemo(() => {
    const m = new Map<string, SpaPartner[]>()
    partners.forEach((p) => m.set(p.country, [...(m.get(p.country) ?? []), p]))
    return Array.from(m.entries())
  }, [partners])
  const shown = country ? groups.filter(([c]) => c === country) : groups

  // ?country=<countrySlug> → pays affiché (libellé localisé)
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("country")
    if (!wanted) return
    const match = partners.find((p) => p.countrySlug === wanted)
    if (match) setCountry(match.country)
  }, [partners])

  const select = (value: string | null) => {
    setCountry(value)
    const url = new URL(window.location.href)
    const slug = value
      ? partners.find((p) => p.country === value)?.countrySlug
      : undefined
    if (slug) url.searchParams.set("country", slug)
    else url.searchParams.delete("country")
    window.history.replaceState(
      window.history.state,
      "",
      url.pathname + url.search + url.hash
    )
  }

  const chip = (label: string, value: string | null, count: number) => {
    const active = country === value
    return (
      <li key={label} className="shrink-0">
        <button
          type="button"
          aria-pressed={active}
          onClick={() => select(value)}
          className={clx(
            "flex min-h-[44px] items-center gap-x-2 border px-4 text-xs uppercase tracking-caps transition-colors duration-200",
            active
              ? "border-ink bg-ink text-ivory"
              : "border-hairline text-ink-soft hover:border-gold-deep hover:text-gold-deep"
          )}
        >
          {label}
          <span className={active ? "text-ivory/70" : "text-ink-muted"}>{count}</span>
        </button>
      </li>
    )
  }

  return (
    <div id="spa-finder" className="mx-auto mt-12 max-w-5xl scroll-mt-28">
      <p className="t-label mb-4 text-center">{t("editorial.spas.filter")}</p>
      <ul
        className="no-scrollbar -mx-6 flex gap-x-2 overflow-x-auto px-6 pb-2 small:mx-0 small:flex-wrap small:justify-center small:gap-y-2 small:overflow-visible small:px-0"
        aria-label={t("editorial.spas.filter")}
      >
        {chip(t("editorial.spas.all"), null, partners.length)}
        {groups.map(([c, list]) => chip(c, c, list.length))}
      </ul>
      <div className="mt-14 space-y-16" aria-live="polite">
        {shown.map(([c, list]) => (
          <div key={c}>
            <p className="t-eyebrow border-b border-hairline pb-4">{c}</p>
            <ul className="mt-8 grid gap-x-10 gap-y-10 small:grid-cols-2">
              {list.map((p, k) => {
                const body = (
                  <>
                    {p.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.image.src}
                        alt={p.image.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-28 w-24 shrink-0 object-cover small:h-32 small:w-28"
                      />
                    )}
                    <div>
                      <h3 className="t-item-title transition-colors duration-200 group-hover:text-gold-deep">
                        {p.name}
                      </h3>
                      <p className="t-label mt-1">{p.city}</p>
                      <p className="t-body mt-3">{p.description}</p>
                      {p.slug && discoverLabel && (
                        <span className="t-link mt-3">{discoverLabel}</span>
                      )}
                    </div>
                  </>
                )
                return (
                  <li key={p.slug ?? `${p.name}-${p.city}-${k}`}>
                    {p.slug ? (
                      <LocalizedClientLink
                        href={`/maison/spas/${p.slug}`}
                        className="group flex gap-5"
                        data-testid="spa-card"
                      >
                        {body}
                      </LocalizedClientLink>
                    ) : (
                      <div className="flex gap-5">{body}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
