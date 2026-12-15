import { getCatalogMap } from "@lib/data/catalog-map"
import { UNIVERSES, universeHref } from "@lib/catalog/universes"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rail from "@modules/common/components/rail"

/**
 * « Explorer d'autres univers » : grandes tuiles des univers de la maison
 * (sauf l'univers courant). Fin de page catégorie, fiche produit, recherche
 * sans résultat, 404 — toujours une suite.
 */
export default async function ExploreUniverses({
  exclude,
  title,
}: {
  exclude?: string
  title?: string
}) {
  const [t, map] = await Promise.all([getServerT(), getCatalogMap()])
  const items = UNIVERSES.filter((u) => u.key !== exclude)
    .map((u) => {
      const cats = u.handles.map((h) => map.get(h)).filter((c) => c && c.count > 0)
      const thumb = cats.find((c) => c?.thumbnail)?.thumbnail
      // nombre de créations de la page de destination (cohérent au clic)
      const dest = map.get(u.landing ?? u.handles[0])
      const count = dest?.count ?? 0
      return { u, thumb, count }
    })
    .filter((x) => x.count > 0)
  if (!items.length) return null

  return (
    <section className="border-t border-hairline pt-12 small:pt-16" data-testid="explore-universes">
      <div className="mb-8 flex items-end justify-between gap-6">
        <div>
          <p className="t-eyebrow">{t("plp.explore.eyebrow")}</p>
          <h2 className="mt-3 t-section-title">{title ?? t("plp.explore.title")}</h2>
        </div>
        <LocalizedClientLink href="/store" className="t-link hidden shrink-0 xsmall:inline-flex">
          {t("plp.explore.all")}
        </LocalizedClientLink>
      </div>
      <Rail label={title ?? t("plp.explore.title")}>
        {items.map(({ u, thumb, count }) => (
          <li key={u.key} className="w-[70vw] shrink-0 snap-start xsmall:w-[44vw] small:w-[calc((100%-4.5rem)/4)]">
            <LocalizedClientLink href={universeHref(u)} className="group block" data-testid="universe-tile">
              <span className="relative block aspect-[4/3] overflow-hidden bg-white ring-1 ring-hairline">
                {thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-900 ease-luxury group-hover:scale-[1.04]"
                  />
                )}
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-3">
                <span className="t-product-name transition-colors duration-200 group-hover:text-gold-deep">
                  {t(u.titleKey)}
                </span>
                <span className="t-meta shrink-0">{t("store.productsCount", { count })}</span>
              </span>
            </LocalizedClientLink>
          </li>
        ))}
      </Rail>
      <LocalizedClientLink href="/store" className="t-link mt-8 xsmall:hidden">
        {t("plp.explore.all")}
      </LocalizedClientLink>
    </section>
  )
}
