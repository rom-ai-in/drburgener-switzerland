"use client"

import type { Hit } from "instantsearch.js"
import { useEffect, useRef } from "react"
import { useHits, useInstantSearch } from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import { useT } from "@lib/i18n"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import CardImage from "@modules/products/components/card-image"
import QuickAdd from "@modules/store/components/quick-add"
import SearchPagination from "./pagination"
import { RevealGroup } from "@modules/common/components/reveal"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const t = useT()
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState } = useInstantSearch()
  const { isSearching, hasNoResultsYet } = useSearchSettled()

  const { page, ...refinements } = indexUiState
  const currentPage = page ?? 1
  const refinementKey = JSON.stringify(refinements)

  const settled = useRef({ page: currentPage, refinementKey })

  useEffect(() => {
    if (!isSearching) {
      settled.current = { page: currentPage, refinementKey }
    }
  }, [isSearching, currentPage, refinementKey])

  const isPagingOnly =
    refinementKey === settled.current.refinementKey &&
    currentPage !== settled.current.page

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)

  if (status === "error") {
    return (
      <div
        className="border-t border-hairline py-16 text-center"
        data-testid="products-error"
      >
        <p className="font-display text-2xl font-light text-ink">
          {t("common.errorTitle")}
        </p>
        <p className="mt-3 text-[0.8rem] text-ink-soft">
          {error?.message ?? t("common.tryAgain")}
        </p>
      </div>
    )
  }

  return (
    <>
      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <div
          className="border-t border-hairline py-20 text-center"
          data-testid="no-products"
        >
          <p className="font-display text-[1.6rem] font-light text-ink">
            {t("store.empty.title")}
          </p>
          <p className="mx-auto mt-3 max-w-[42ch] text-[0.8rem] leading-relaxed text-ink-soft">
            {t("store.empty.body")}
          </p>
        </div>
      ) : (
        <RevealGroup
          as="ul"
          className="grid w-full grid-cols-2 items-start gap-x-3 gap-y-12 small:grid-cols-3 small:gap-x-4 small:gap-y-16"
          data-testid="products-list"
        >
          {items.map((hit) =>
            hit.handle ? (
              <li key={hit.objectID} className="group" data-testid="product-wrapper">
                {/* Image — ratio naturel pleine largeur, collées (LV), jamais coupées */}
                <div className="relative w-full">
                  <LocalizedClientLink
                    href={`/products/${hit.handle}`}
                    className="block w-full"
                    data-testid="product-link"
                  >
                    {hit.thumbnail ? (
                      <CardImage
                        src={hit.thumbnail}
                        alt={hit.title || ""}
                        natural
                      />
                    ) : null}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-noir/0 transition-colors duration-500 group-hover:bg-noir/[0.04]"
                    />
                  </LocalizedClientLink>
                  <QuickAdd handle={hit.handle} />
                </div>

                {/* Caption */}
                <LocalizedClientLink
                  href={`/products/${hit.handle}`}
                  className="mt-4 flex items-baseline justify-between gap-4"
                >
                  <h3
                    className="min-w-0 flex-1 text-[0.88rem] font-normal leading-snug tracking-[0.01em] text-ink transition-colors duration-200 group-hover:text-gold-deep"
                    data-testid="product-title"
                  >
                    {hit.title}
                  </h3>
                  <HitPrice hit={hit} currencyCode={currencyCode} />
                </LocalizedClientLink>

                {/* Découverte au survol */}
                <p
                  aria-hidden
                  className="mt-2.5 translate-y-1 text-[0.58rem] font-medium uppercase tracking-[0.26em] text-gold-deep opacity-0 transition-all duration-300 ease-luxury group-hover:translate-y-0 group-hover:opacity-100"
                >
                  {t("common.discover")}
                </p>
              </li>
            ) : null
          )}
        </RevealGroup>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits
