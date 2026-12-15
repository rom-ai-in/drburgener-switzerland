import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { catName } from "@lib/i18n/core"
import { getServerT, resolveLocale } from "@lib/i18n/server"
import { normalizeQuery, searchCatalog } from "@lib/search/catalog-search"
import ContinueExploring from "@modules/catalog/components/continue-exploring"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"
import SearchForm from "@modules/search/components/search-form"
import { Pagination } from "@modules/store/components/pagination"

const PAGE_SIZE = 24

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{
    q?: string | string[]
    cat?: string | string[]
    page?: string | string[]
  }>
}

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = normalizeQuery((await props.searchParams).q)
  const t = await getServerT()
  return {
    title: query ? t("search.resultsFor", { query }) : t("search.title"),
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  const searchParams = await props.searchParams
  const query = normalizeQuery(searchParams.q)
  const activeCategory = first(searchParams.cat).slice(0, 120)
  const t = await getServerT()

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  // 1. Moteur sémantique → ids ordonnés par pertinence (+ catégories).
  // 2. Fiches complètes via Medusa (prix de la région, traductions, ajout
  //    rapide) dans cet ordre.
  const result = query ? await searchCatalog(query, await resolveLocale()) : null
  let ids: string[] = []
  let total = 0
  let categories: { handle: string; count: number }[] = []
  let fallbackProducts: Awaited<ReturnType<typeof listProducts>>["response"] | null = null

  const filtered = result
    ? activeCategory
      ? result.hits.filter((h) => h.category_handles.includes(activeCategory))
      : result.hits
    : []
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(Math.max(Number(first(searchParams.page)) || 1, 1), totalPages)

  if (result) {
    total = filtered.length
    categories = result.categories
    ids = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((h) => h.id)
  } else if (query) {
    // Moteur indisponible : recherche Medusa classique.
    fallbackProducts = (
      await listProducts({ countryCode, queryParams: { q: query, limit: PAGE_SIZE } })
    ).response
    total = fallbackProducts.count
  }

  const products = fallbackProducts
    ? fallbackProducts.products
    : ids.length
      ? await listProducts({
          countryCode,
          queryParams: { id: ids, limit: ids.length },
        }).then(({ response }) => {
          const byId = new Map(response.products.map((p) => [p.id, p]))
          return ids.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => Boolean(p))
        })
      : []

  const allCount = result?.hits.length ?? total
  const chipHref = (handle?: string) => {
    const params = new URLSearchParams({ q: query })
    if (handle) params.set("cat", handle)
    return `/search?${params.toString()}`
  }
  const popular = t("search.popular").split("|").filter(Boolean)
  // 7 catégories les plus spécifiques (+ la catégorie active si plus loin)
  const chips = categories.slice(0, 7)
  const active = categories.find((c) => c.handle === activeCategory)
  if (active && !chips.includes(active)) chips.push(active)

  return (
    <div className="content-container pb-16 small:pb-24" data-testid="search-container">
      <header className="page-header pb-8 small:pb-10">
        <p className="t-eyebrow mb-4">{t("search.title")}</p>
        <h1 className="t-page-title">
          {query ? t("search.queryTitle", { query }) : t("search.title")}
        </h1>
        {query && (
          <p className="t-meta mt-4" data-testid="search-count">
            {t("search.results", { count: total })}
          </p>
        )}
      </header>

      <SearchForm key={query} countryCode={countryCode} defaultValue={query} className="mb-10 max-w-xl" />

      {/* Affiner par catégorie (facettes du moteur) */}
      {query && categories.length > 1 && (
        <nav
          aria-label={t("search.refine")}
          className="no-scrollbar -mx-6 mb-10 overflow-x-auto px-6 small:mx-0 small:px-0"
          data-testid="search-categories"
        >
          <ul className="flex min-w-max items-center gap-x-6 border-b border-hairline small:min-w-0 small:flex-wrap">
            {[{ handle: "", count: allCount }, ...chips].map((category) => {
              const active = category.handle === activeCategory
              return (
                <li key={category.handle || "all"}>
                  <LocalizedClientLink
                    href={chipHref(category.handle || undefined)}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "-mb-px flex min-h-[44px] items-center gap-x-1.5 border-b border-gold-deep text-meta text-gold-deep"
                        : "-mb-px flex min-h-[44px] items-center gap-x-1.5 border-b border-transparent text-meta text-ink-soft transition-colors duration-200 hover:text-gold-deep"
                    }
                  >
                    {category.handle
                      ? catName(t, { handle: category.handle, name: category.handle })
                      : t("search.all")}
                    <span className="text-ink-muted">({category.count})</span>
                  </LocalizedClientLink>
                </li>
              )
            })}
          </ul>
        </nav>
      )}

      {query && products.length === 0 ? (
        <section className="panel-quiet max-w-2xl" data-testid="search-no-results">
          <p className="t-block-title">{t("search.noResults", { query })}</p>
          <p className="t-body mt-3">{t("search.noResultsHint")}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {popular.map((term) => (
              <li key={term}>
                <LocalizedClientLink
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="flex min-h-[36px] items-center border border-hairline bg-ivory-paper px-4 text-meta text-ink-soft transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
                >
                  {term}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </section>
      ) : !query ? (
        <section data-testid="search-empty">
          <h2 className="t-label mb-4">{t("search.popularTitle")}</h2>
          <ul className="flex flex-wrap gap-2">
            {popular.map((term) => (
              <li key={term}>
                <LocalizedClientLink
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="flex min-h-[36px] items-center border border-hairline px-4 text-meta text-ink-soft transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
                >
                  {term}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          <ul
            className="grid w-full grid-cols-2 items-start gap-x-3 gap-y-12 small:grid-cols-3 small:gap-x-4 small:gap-y-16"
            data-testid="search-results"
          >
            {products.map((product) => (
              <li key={product.id}>
                <ProductPreview product={product} region={region} natural />
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <div className="mt-16 flex justify-center">
              <Pagination page={page} totalPages={totalPages} data-testid="search-pagination" />
            </div>
          )}
        </>
      )}

      <div className="mt-16 small:mt-24">
        <ContinueExploring countryCode={countryCode} showAlsoLike={false} />
      </div>
    </div>
  )
}
