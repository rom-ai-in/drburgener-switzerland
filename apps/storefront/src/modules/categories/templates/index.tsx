import { catName } from "@lib/i18n/core"
import { getServerT } from "@lib/i18n/server"
import { notFound } from "next/navigation"

import { getCategoryCopy } from "@lib/content/category-copy"

import { getCatalogMap } from "@lib/data/catalog-map"
import { Universe, universeOf, universeHref } from "@lib/catalog/universes"
import Breadcrumbs, { Crumb } from "@modules/catalog/components/breadcrumbs"
import CategoryRail from "@modules/catalog/components/category-rail"
import CategorySeo from "@modules/categories/components/category-seo"
import ContinueExploring from "@modules/catalog/components/continue-exploring"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import SortSelect from "@modules/store/components/sort-select"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { SortOptions } from "@lib/util/sort-products"

/**
 * Page catégorie — parcours Louis Vuitton, jamais d'impasse :
 *  1. fil d'Ariane (Accueil / Boutique / univers / catégorie) + JSON-LD ;
 *  2. surtitre univers + titre + description ;
 *  3. carrousel des catégories sœurs (tuiles visuelles, courante en or) ;
 *  4. barre collante : nombre de créations + tri (jamais de prix) ;
 *  5. grille ratio naturel + pagination ;
 *  6. bloc éditorial SEO (textes du site d'origine, ×10 langues) ;
 *  7. suite : vous aimerez aussi · récemment consultés · autres univers ·
 *     services de la maison.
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
  if (!category || !countryCode) notFound()

  const [t, map, copy] = await Promise.all([
    getServerT(),
    getCatalogMap(),
    getCategoryCopy(category.handle),
  ])
  const pageNumber = page ? parseInt(page) : 1

  // univers éditorial ; une catégorie à enfants (arborescence Medusa) devient
  // son propre univers
  const children = (category.category_children ?? []).filter(Boolean)
  const universe: Universe | undefined = children.length
    ? {
        key: category.handle,
        titleKey: `cat.${category.handle}`,
        landing: category.handle,
        handles: [category.handle, ...children.map((c) => c.handle)],
      }
    : universeOf(category.handle)

  const parents: HttpTypes.StoreProductCategory[] = []
  for (let p = category.parent_category; p; p = p.parent_category)
    parents.unshift(p)

  const title = catName(t, category)
  const universeTitle = universe
    ? children.length
      ? title
      : t(universe.titleKey)
    : undefined

  const crumbs: Crumb[] = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.side.boutique"), href: "/store" },
    ...parents.map((p) => ({
      label: catName(t, p),
      href: `/categories/${p.handle}`,
    })),
  ]
  if (
    universe &&
    !children.length &&
    !parents.length &&
    universe.landing !== category.handle
  ) {
    crumbs.push({ label: t(universe.titleKey), href: universeHref(universe) })
  }
  crumbs.push({ label: title })

  const count =
    map.get(category.handle)?.count ?? category.products?.length ?? 0

  // accroche : texte maison localisé, sinon description Medusa (non traduite)
  const intro = copy?.intro || category.description
  const seoBody = copy?.body?.filter(Boolean) ?? []

  return (
    <div data-testid="category-container">
      <div className="content-container">
        <header className="pt-6 small:pt-8">
          <Breadcrumbs
            items={crumbs}
            countryCode={countryCode}
            label={t("plp.breadcrumb")}
          />
          <div className="pb-8 pt-8 small:pb-10 small:pt-12">
            {universeTitle && universeTitle !== title && (
              <p className="t-eyebrow">{universeTitle}</p>
            )}
            <h1 className="mt-4 t-page-title" data-testid="category-page-title">
              {title}
            </h1>
            {intro && (
              <p
                className="mt-5 max-w-2xl t-body"
                data-testid="category-intro"
              >
                {intro}
              </p>
            )}
          </div>
        </header>

        {universe && (
          <div className="mb-10 small:mb-12">
            <CategoryRail
              universe={universe}
              current={category.handle}
              map={map}
              t={t}
            />
          </div>
        )}
      </div>

      {/* barre collante sous le header (compte + tri), limitée à la grille :
          elle se retire avec les produits, jamais par-dessus la suite */}
      <div>
        <div className="sticky top-[104px] z-subnav border-y border-hairline bg-ivory-paper/95 backdrop-blur-sm">
          <div className="content-container flex h-14 items-center justify-between gap-4">
            <p className="t-label" data-testid="category-count">
              {t("store.productsCount", { count })}
            </p>
            <SortSelect current={sortBy} />
          </div>
        </div>

        <div className="content-container">
          <div className="pb-16 pt-8 small:pb-24 small:pt-10">
            <PaginatedProducts
              sortBy={sortBy}
              page={pageNumber}
              categoryId={category.id}
              countryCode={countryCode}
              optionValueIds={optionValueIds}
            />
          </div>
        </div>
      </div>

      {seoBody.length > 0 && (
        <div className="content-container">
          <CategorySeo
            eyebrow={t("plp.seo.eyebrow")}
            title={title}
            paragraphs={seoBody}
            moreLabel={t("plp.seo.more")}
            lessLabel={t("plp.seo.less")}
          />
        </div>
      )}

      <div className="content-container">
        <ContinueExploring
          countryCode={countryCode}
          categoryHandles={[category.handle]}
          excludeIds={map.get(category.handle)?.productIds}
          universe={universe?.key}
        />
      </div>
    </div>
  )
}
