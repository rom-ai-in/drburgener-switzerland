import PaginatedProducts from "@modules/store/templates/paginated-products"
import SortSelect from "@modules/store/components/sort-select"
import { getServerT } from "@lib/i18n/server"
import Breadcrumbs from "@modules/catalog/components/breadcrumbs"
import ContinueExploring from "@modules/catalog/components/continue-exploring"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { SortOptions } from "@lib/util/sort-products"

/**
 * Page collection — langage store LV : eyebrow + Cormorant + description,
 * tri select luxe (JAMAIS de prix), grille ratio naturel pleine largeur
 * avec reveal, pagination chevrons fins. L'ancien header starter
 * (`font-display text-2xl font-light`) et le sidebar RefinementList sont supprimés.
 */
export default async function CollectionTemplate({
  sortBy,
  collection,
  page,
  countryCode,
  optionValueIds,
}: {
  sortBy?: SortOptions
  collection: HttpTypes.StoreCollection
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const t = await getServerT()
  const pageNumber = page ? parseInt(page) : 1

  return (
    <div className="content-container">
      <header className="pt-6 small:pt-8">
        <Breadcrumbs
          countryCode={countryCode}
          label={t("plp.breadcrumb")}
          items={[
            { label: t("nav.home"), href: "/" },
            { label: t("nav.side.boutique"), href: "/store" },
            { label: collection.title },
          ]}
        />
        <div className="border-b border-hairline pb-8 pt-8 small:pb-10 small:pt-12">
          <p className="t-eyebrow">{t("collections.eyebrow")}</p>
          <h1 className="mt-4 t-page-title" data-testid="collection-page-title">
            {collection.title}
          </h1>
        </div>
      </header>

      <div className="flex h-14 items-center justify-end border-b border-hairline">
        <SortSelect current={sortBy} />
      </div>

      <div className="pb-16 pt-8 small:pb-24 small:pt-10">
        <PaginatedProducts
          sortBy={sortBy}
          page={pageNumber}
          collectionId={collection.id}
          countryCode={countryCode}
          optionValueIds={optionValueIds}
        />
      </div>

      <ContinueExploring countryCode={countryCode} showAlsoLike={false} />
    </div>
  )
}
