import { getCatalogMap } from "@lib/data/catalog-map"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { universeOf } from "@lib/catalog/universes"
import { getServerT } from "@lib/i18n/server"
import Rail from "@modules/common/components/rail"
import ProductPreview from "@modules/products/components/product-preview"

/**
 * « Vous aimerez aussi » : créations du même univers (ou des mêmes
 * catégories pour une fiche produit), hors produits déjà affichés.
 */
export default async function AlsoLike({
  countryCode,
  categoryHandles,
  excludeIds = [],
  title,
  eyebrow,
  limit = 8,
}: {
  countryCode: string
  /** catégories d'origine (la 1re fixe l'univers) */
  categoryHandles: string[]
  excludeIds?: string[]
  title?: string
  eyebrow?: string
  limit?: number
}) {
  const [t, map, region] = await Promise.all([
    getServerT(),
    getCatalogMap(),
    getRegion(countryCode),
  ])
  if (!region) return null

  const exclude = new Set(excludeIds)
  const ordered: string[] = []
  const push = (ids: string[]) =>
    ids.forEach((id) => !exclude.has(id) && !ordered.includes(id) && ordered.push(id))
  // 1) mêmes catégories, 2) reste de l'univers
  categoryHandles.forEach((h) => push(map.get(h)?.productIds ?? []))
  const universe = universeOf(categoryHandles[0])
  universe?.handles.forEach((h) => push(map.get(h)?.productIds ?? []))
  const ids = ordered.slice(0, limit)
  if (!ids.length) return null

  const { response } = await listProducts({
    countryCode,
    queryParams: { id: ids, limit: ids.length },
  }).catch(() => ({ response: { products: [], count: 0 } }))
  const products = ids
    .map((id) => response.products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p)
  if (!products.length) return null

  return (
    <section className="border-t border-hairline pt-12 small:pt-16" data-testid="also-like">
      <p className="t-eyebrow">{eyebrow ?? t("pdp.related.title")}</p>
      <h2 className="mb-8 mt-3 t-section-title">{title ?? t("plp.alsoLike")}</h2>
      <Rail label={title ?? t("plp.alsoLike")}>
        {products.map((p) => (
          <li key={p.id} className="w-[44vw] shrink-0 snap-start xsmall:w-[30vw] small:w-[calc((100%-4.5rem)/4)]">
            <ProductPreview product={p} region={region} />
          </li>
        ))}
      </Rail>
    </section>
  )
}
