import { notFound } from "next/navigation"
import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"

export default function CategoryTemplate({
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
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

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
      className="flex flex-col small:flex-row small:items-start py-6 content-container"
      data-testid="category-container"
    >
      {/* Tri + filtres (options produit) — le picker d'options est actif */}
      <RefinementList sortBy={sort} data-testid="sort-by-container" />

      <div className="w-full">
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
                    {parent.name}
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
            {category.name}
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
                    {c.name}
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

        <Suspense
          fallback={
            <SkeletonProductGrid
              numberOfProducts={category.products?.length ?? 8}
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
    </div>
  )
}