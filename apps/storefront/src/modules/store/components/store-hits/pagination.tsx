"use client"

import { usePagination } from "react-instantsearch"

import { clx } from "@modules/common/components/ui"

const SearchPagination = () => {
  const { pages, currentRefinement, nbPages, refine } = usePagination({
    padding: 2,
  })

  if (nbPages <= 1) {
    return null
  }

  const renderPage = (page: number) => (
    <button
      key={page}
      className={clx(
        "flex h-10 min-w-[2.5rem] items-center justify-center border text-[0.72rem] font-medium tracking-[0.08em] transition-colors duration-200",
        page === currentRefinement
          ? "border-noir bg-noir text-champagne"
          : "border-hairline text-ink-soft hover:border-gold-deep hover:text-gold-deep"
      )}
      disabled={page === currentRefinement}
      onClick={() => refine(page)}
      data-testid="pagination-page"
    >
      {page + 1}
    </button>
  )

  const renderEllipsis = (key: string) => (
    <span
      key={key}
      className="flex h-10 cursor-default items-center px-1 text-[0.72rem] text-ink-muted"
    >
      …
    </span>
  )

  const lastPage = nbPages - 1

  return (
    <div className="mt-16 flex w-full justify-center">
      <div className="flex items-center gap-2" data-testid="product-pagination">
        {!pages.includes(0) && renderPage(0)}
        {!pages.includes(0) && !pages.includes(1) && renderEllipsis("start")}
        {pages.map(renderPage)}
        {!pages.includes(lastPage) &&
          !pages.includes(lastPage - 1) &&
          renderEllipsis("end")}
        {!pages.includes(lastPage) && renderPage(lastPage)}
      </div>
    </div>
  )
}

export default SearchPagination
