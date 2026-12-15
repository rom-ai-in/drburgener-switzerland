import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { getServerT } from "@lib/i18n/server"
import ContinueExploring from "@modules/catalog/components/continue-exploring"
import ProductPreview from "@modules/products/components/product-preview"
import SearchForm from "@modules/search/components/search-form"

const RESULT_LIMIT = 24

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

const getQuery = (q?: string | string[]) =>
  (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = getQuery((await props.searchParams).q)
  return {
    title: query ? `Search results for "${query}"` : "Search",
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  const query = getQuery((await props.searchParams).q)
  const t = await getServerT()

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const { response } = query
    ? await listProducts({
        countryCode,
        queryParams: { q: query, limit: RESULT_LIMIT },
      })
    : { response: { products: [], count: 0 } }

  return (
    <div className="content-container pb-16 small:pb-24" data-testid="search-container">
      <header className="page-header pb-8 small:pb-10">
        <h1 className="t-page-title">
          {query ? t("search.resultsFor", { query }) : t("search.title")}
        </h1>
      </header>
      <SearchForm
        countryCode={countryCode}
        defaultValue={query}
        className="mb-10 max-w-xl"
      />
      {query && (
        <p className="t-label mb-6">
          {t("search.results", { count: response.count })}
        </p>
      )}
      {query && response.products.length === 0 ? (
        <p className="t-body">
          {t("search.noResults", { query })}
        </p>
      ) : (
        <ul
          className="grid w-full grid-cols-2 items-start gap-x-3 gap-y-12 small:grid-cols-3 small:gap-x-4 small:gap-y-16"
          data-testid="search-results"
        >
          {response.products.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} natural />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-16 small:mt-24">
        <ContinueExploring countryCode={countryCode} showAlsoLike={false} />
      </div>
    </div>
  )
}
