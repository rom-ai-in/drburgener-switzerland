import { catName } from "@lib/i18n/core"
import { getServerT } from "@lib/i18n/server"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import SortSelect from "@modules/store/components/sort-select"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { SortOptions } from "@lib/util/sort-products"

/**
 * Page catégorie — langage store LV : en-tête éditorial (breadcrumb +
 * Cormorant + description), tri select luxe (JAMAIS de prix), grille
 * ratio naturel pleine largeur avec reveal, pagination chevrons fins.
 * L'ancien sidebar RefinementList (starter) est supprimé.
 */
export default async function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  const t = await getServerT()
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (category: HttpTypes.StoreProductCategory) => {
    if (category.parent_category) {
      parents.push(category.parent_category)
      getParents(category.parent_category)
    }
  }

  getParents(category)

  return (
    <div
      className="content-container py-10 small:py-14"
      data-testid="category-container"
    >
      {/* ── En-tête éditorial ── */}
      <div className="mb-10 border-b border-hairline pb-7">
        {parents.length > 0 && (
          <div className="mb-3 flex flex-row items-center gap-2 text-[0.66rem] uppercase tracking-[0.16em] text-ink-muted">
            {parents.map((parent) => (
              <span key={parent.id} className="flex items-center gap-2">
                <LocalizedClientLink
                  className="transition-colors hover:text-gold-deep"
                  href={`/categories/${parent.handle}`}
                >
                  {catName(t, parent)}
                </LocalizedClientLink>
                <span aria-hidden>/</span>
              </span>
            ))}
          </div>
        )}
        <h1
          className="font-display text-4xl font-light leading-tight text-ink small:text-5xl"
          data-testid="category-page-title"
        >
          {catName(t, category)}
        </h1>
        {category.description && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
            {category.description}
          </p>
        )}
      </div>

      {/* ── Sous-catégories ── */}
      {category.category_children && (
        <div className="mb-9">
          <ul className="grid grid-cols-1 gap-2.5 small:grid-cols-2">
            {category.category_children?.map((c) => (
              <li key={c.id}>
                <LocalizedClientLink
                  href={`/categories/${c.handle}`}
                  className="group flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-gold-deep"
                >
                  {catName(t, c)}
                  <span
                    aria-hidden
                    className="translate-x-0 text-gold-soft opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"
                  >
                    →
                  </span>
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Tri — select luxe, zéro prix ── */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <SortSelect current={sort} />
      </div>

      <Suspense
        fallback={
          <SkeletonProductGrid
            numberOfProducts={category.products?.length ?? 12}
          />
        }
      >
        <PaginatedProducts
          sortBy={sort}
          page={pageNumber}
          categoryId={category.id}
          countryCode={countryCode}
          optionValueIds={optionValueIds}
        />
      </Suspense>
    </div>
  )
}