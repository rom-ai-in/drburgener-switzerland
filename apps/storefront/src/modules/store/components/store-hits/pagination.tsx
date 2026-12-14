"use client"

import { usePagination } from "react-instantsearch"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"

/**
 * Pagination — modèle Louis Vuitton : pas de numéros encadrés.
 * Chevrons fins ‹ › + numéros de page en texte pur, page active =
 * or souligné fin. Ellipses pour les longues plages. Rendue
 * immédiatement avec la grille (aucune apparition progressive).
 */
const SearchPagination = () => {
  const t = useT()
  const { pages, currentRefinement, nbPages, refine } = usePagination({
    padding: 2,
  })

  if (nbPages <= 1) {
    return null
  }

  const lastPage = nbPages - 1

  const pageButton = (page: number) => (
    <button
      key={page}
      type="button"
      onClick={() => refine(page)}
      aria-current={page === currentRefinement ? "page" : undefined}
      data-testid="pagination-page"
      className={clx(
        "flex h-11 min-w-[2.75rem] items-center justify-center px-1.5 text-[0.85rem] tracking-[0.08em] transition-colors duration-200",
        page === currentRefinement
          ? "font-medium text-gold-deep underline decoration-gold-soft underline-offset-[6px]"
          : "text-ink-soft hover:text-gold-deep",
      )}
    >
      {page + 1}
    </button>
  )

  const ellipsis = (key: string) => (
    <span
      key={key}
      className="flex h-11 cursor-default items-center px-1 text-[0.8rem] text-ink-muted"
    >
      …
    </span>
  )

  const arrowButton = (direction: "prev" | "next") => {
    const disabled =
      direction === "prev"
        ? currentRefinement === 0
        : currentRefinement === lastPage
    return (
      <button
        type="button"
        onClick={() =>
          refine(
            direction === "prev"
              ? currentRefinement - 1
              : currentRefinement + 1,
          )
        }
        disabled={disabled}
        aria-label={
          direction === "prev"
            ? t("store.pagination.prev")
            : t("store.pagination.next")
        }
        data-testid={`pagination-${direction}`}
        className="flex h-11 w-9 items-center justify-center text-ink-soft transition-colors duration-200 hover:text-gold-deep disabled:cursor-default disabled:opacity-35 disabled:hover:text-ink-soft"
      >
        <svg
          aria-hidden
          className="h-4 w-4"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
        >
          {direction === "prev" ? (
            <path d="M10 2L4 8l6 6" />
          ) : (
            <path d="M6 2l6 6-6 6" />
          )}
        </svg>
      </button>
    )
  }

  return (
    <div
      className="mt-16 flex w-full justify-center"
      data-testid="product-pagination"
    >
      <nav
        className="flex items-center gap-1"
        aria-label={t("store.pagination.label")}
      >
        {arrowButton("prev")}
        {!pages.includes(0) && pageButton(0)}
        {!pages.includes(0) && !pages.includes(1) && ellipsis("start")}
        {pages.map(pageButton)}
        {!pages.includes(lastPage) &&
          !pages.includes(lastPage - 1) &&
          ellipsis("end")}
        {!pages.includes(lastPage) && pageButton(lastPage)}
        {arrowButton("next")}
      </nav>
    </div>
  )
}

export default SearchPagination