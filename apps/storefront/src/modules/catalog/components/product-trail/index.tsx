import { getCatalogMap } from "@lib/data/catalog-map"
import { universeOf, universeHref, UNIVERSES } from "@lib/catalog/universes"
import { catName } from "@lib/i18n/core"
import { getServerT } from "@lib/i18n/server"
import { typo } from "@lib/util/typography"
import Breadcrumbs, { Crumb } from "@modules/catalog/components/breadcrumbs"
import ContinueExploring from "@modules/catalog/components/continue-exploring"
import { HttpTypes } from "@medusajs/types"

/** catégories du produit, dans l'ordre éditorial des univers */
async function productCategories(productId: string) {
  const map = await getCatalogMap()
  const handles = UNIVERSES.flatMap((u) => u.handles).filter((h) =>
    map.get(h)?.productIds.includes(productId)
  )
  // catégorie la plus précise d'abord (hors pages « tout l'univers »)
  const landings = new Set(UNIVERSES.map((u) => u.landing))
  return [...handles.filter((h) => !landings.has(h)), ...handles.filter((h) => landings.has(h))]
    .map((h) => map.get(h)!)
}

/** Fil d'Ariane de la fiche produit : Accueil / univers / catégorie / produit */
export async function ProductBreadcrumbs({
  product,
  countryCode,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
}) {
  const [t, cats] = await Promise.all([getServerT(), productCategories(product.id)])
  const main = cats[0]
  const universe = universeOf(main?.handle)
  const items: Crumb[] = [{ label: t("nav.home"), href: "/" }]
  if (universe) items.push({ label: t(universe.titleKey), href: universeHref(universe) })
  if (main && main.handle !== universe?.landing)
    items.push({ label: catName(t, main), href: `/categories/${main.handle}` })
  items.push({ label: typo(product.title) })
  return <Breadcrumbs items={items} countryCode={countryCode} label={t("plp.breadcrumb")} />
}

/** Fin de fiche produit : même univers, historique, autres univers, services */
export async function ProductContinue({
  product,
  countryCode,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
}) {
  const cats = await productCategories(product.id)
  return (
    <ContinueExploring
      countryCode={countryCode}
      categoryHandles={cats.map((c) => c.handle)}
      excludeIds={[product.id]}
      universe={universeOf(cats[0]?.handle)?.key}
      currentHandle={product.handle ?? undefined}
    />
  )
}
