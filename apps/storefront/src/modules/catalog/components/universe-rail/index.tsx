import { getCatalogMap } from "@lib/data/catalog-map"
import { UNIVERSES, universeHref } from "@lib/catalog/universes"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rail from "@modules/common/components/rail"

/** Entrées par univers en tête de boutique (tuiles visuelles, modèle LV). */
export default async function UniverseRail() {
  const [t, map] = await Promise.all([getServerT(), getCatalogMap()])
  const items = UNIVERSES.map((u) => {
    const cats = u.handles.map((h) => map.get(h)).filter((c) => c && c.count > 0)
    return { u, thumb: cats.find((c) => c?.thumbnail)?.thumbnail, n: cats.length }
  }).filter((x) => x.n > 0)
  return (
    <Rail label={t("plp.universes")} data-testid="universe-rail">
      {items.map(({ u, thumb }) => (
        <li key={u.key} className="w-[112px] shrink-0 snap-start small:w-[148px]">
          <LocalizedClientLink href={universeHref(u)} className="group block" data-testid="universe-rail-item">
            <span className="relative block aspect-square overflow-hidden bg-white ring-1 ring-hairline transition-shadow duration-300 group-hover:ring-ink-muted">
              {thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain p-2 transition-transform duration-700 ease-luxury group-hover:scale-[1.04]" />
              )}
            </span>
            <span className="mt-3 block text-2xs font-medium uppercase leading-snug tracking-caps text-ink-soft transition-colors duration-200 group-hover:text-gold-deep">
              {t(u.titleKey)}
            </span>
          </LocalizedClientLink>
        </li>
      ))}
    </Rail>
  )
}
