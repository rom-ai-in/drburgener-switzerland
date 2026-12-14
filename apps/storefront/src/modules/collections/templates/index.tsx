import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import SortSelect from "@modules/store/components/sort-select"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { SortOptions } from "@lib/util/sort-products"

/**
 * Page collection — langage store LV : eyebrow + Cormorant + description,
 * tri select luxe (JAMAIS de prix), grille ratio naturel pleine largeur
 * avec reveal, pagination chevrons fins. L'ancien header starter
 * (`text-2xl-semi`) et le sidebar RefinementList sont supprimés.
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
    <div className="content-container py-10 small:py-14">
      {/* ── En-tête éditorial ── */}
      <div className="mb-10 border-b border-hairline pb-7">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
          {t("collections.eyebrow")}
        </p>
        <h1
          className="mt-3 font-display text-4xl font-light leading-tight text-ink small:text-5xl"
          data-testid="collection-page-title"
        >
          {collection.title}
        </h1>
      </div>

      {/* ── Tri — select luxe, zéro prix ── */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <SortSelect current={sortBy} />
      </div>

      <Suspense
        fallback={
          <SkeletonProductGrid
            numberOfProducts={collection.products?.length ?? 12}
          />
        }
      >
        <PaginatedProducts
          sortBy={sortBy}
          page={pageNumber}
          collectionId={collection.id}
          countryCode={countryCode}
          optionValueIds={optionValueIds}
        />
      </Suspense>
    </div>
  )
}