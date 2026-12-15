"use client"

import { useMemo, useState } from "react"

import { useT } from "@lib/i18n"
import type { SpaPartner } from "@lib/content/editorial/types"
import { clx } from "@modules/common/components/ui"

/**
 * « Trouvez votre spa par pays » (site actuel) : puces de filtre (défilement
 * horizontal au doigt sur mobile), puis partenaires groupés par pays.
 */
export default function SpaFinder({ partners }: { partners: SpaPartner[] }) {
  const t = useT()
  const [country, setCountry] = useState<string | null>(null)
  const groups = useMemo(() => {
    const m = new Map<string, SpaPartner[]>()
    partners.forEach((p) => m.set(p.country, [...(m.get(p.country) ?? []), p]))
    return Array.from(m.entries())
  }, [partners])
  const shown = country ? groups.filter(([c]) => c === country) : groups

  const chip = (label: string, value: string | null, count: number) => {
    const active = country === value
    return (
      <li key={label} className="shrink-0">
        <button
          type="button"
          aria-pressed={active}
          onClick={() => setCountry(value)}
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
    <div className="mx-auto mt-12 max-w-5xl">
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
              {list.map((p, k) => (
                <li key={`${p.name}-${p.city}-${k}`} className="flex gap-5">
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
                    <h3 className="t-item-title">{p.name}</h3>
                    <p className="t-label mt-1">{p.city}</p>
                    <p className="t-body mt-3">{p.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
