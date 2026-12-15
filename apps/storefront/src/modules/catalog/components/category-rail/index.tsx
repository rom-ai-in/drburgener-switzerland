import { catName } from "@lib/i18n/core"
import type { TFunc } from "@lib/i18n/core"
import type { CatalogCategory } from "@lib/data/catalog-map"
import { Universe } from "@lib/catalog/universes"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rail from "@modules/common/components/rail"
import { clx } from "@modules/common/components/ui"

/**
 * Carrousel des sous-catégories de l'univers courant, en tête de page
 * (modèle LV) : tuile visuelle + libellé, la catégorie courante soulignée
 * d'or. On voit immédiatement « où l'on est » et « où aller ensuite ».
 */
export default function CategoryRail({
  universe,
  current,
  map,
  t,
}: {
  universe: Universe
  current?: string
  map: Map<string, CatalogCategory>
  t: TFunc
}) {
  const items = universe.handles
    .map((h) => map.get(h))
    .filter((c): c is CatalogCategory => !!c && c.count > 0)
  if (items.length < 2) return null

  return (
    <Rail label={t(universe.titleKey)} data-testid="category-rail">
      {items.map((c) => {
        const active = c.handle === current
        const label =
          c.handle === universe.landing ? t("common.viewAll") : catName(t, c)
        return (
          <li key={c.handle} className="w-[112px] shrink-0 snap-start small:w-[148px]">
            <LocalizedClientLink
              href={`/categories/${c.handle}`}
              aria-current={active ? "page" : undefined}
              className="group block"
              data-testid="category-rail-item"
            >
              <span
                className={clx(
                  "relative block aspect-square overflow-hidden bg-white transition-shadow duration-300",
                  active ? "ring-1 ring-gold-deep" : "ring-1 ring-hairline group-hover:ring-ink-muted"
                )}
              >
                {c.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={c.thumbnail}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain p-2 transition-transform duration-700 ease-luxury group-hover:scale-[1.04]"
                  />
                )}
              </span>
              <span
                className={clx(
                  "mt-3 block text-2xs font-medium uppercase leading-snug tracking-caps transition-colors duration-200",
                  active ? "text-gold-deep" : "text-ink-soft group-hover:text-gold-deep"
                )}
              >
                {label}
              </span>
              <span
                aria-hidden
                className={clx(
                  "mt-2 block h-px origin-left bg-gold-deep transition-transform duration-500 ease-luxury rtl:origin-right",
                  active ? "scale-x-100" : "scale-x-0"
                )}
              />
            </LocalizedClientLink>
          </li>
        )
      })}
    </Rail>
  )
}
