"use client"

import { useState } from "react"
import { useCurrentRefinements, useSortBy, useStats } from "react-instantsearch"

import { useT } from "@lib/i18n"
import { getSortOptions } from "./attributes"
import FiltersDrawer from "./filters-drawer"

/**
 * Toolbar — disposition LV : comptage de résultats à gauche, menu déroulant
 * « Trier par » + trigger « Filtres » (badge du nombre actif) à droite.
 * Le toolbar POSSÈDE l'état du drawer de filtres (pattern drawer panier :
 * state + Dialog inline, aucun portal entre composants).
 */
export const StoreToolbar = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  const stats = useStats()
  const { items } = useCurrentRefinements()
  const activeCount = items.flatMap((item) => item.refinements).length
  const nbHits =
    typeof stats?.nbHits === "number" ? (stats.nbHits as number) : null
  const [filtersOpen, setFiltersOpen] = useState(false)

  const sortOptions = getSortOptions(currencyCode)
  const { currentRefinement, refine } = useSortBy({ items: sortOptions })

  return (
    <>
      <div
        className="mb-8 flex flex-col gap-4 small:flex-row small:items-center small:justify-between"
        data-testid="store-toolbar"
      >
        <span
          className="text-[0.64rem] font-medium uppercase tracking-[0.24em] text-ink-muted"
          data-testid="results-count"
        >
          {nbHits === null
            ? t("store.title")
            : t("store.productsCount", { count: nbHits })}
        </span>

        <div className="flex w-full items-center gap-4 small:w-auto">
          {/* Tri — menu déroulant (LV) */}
          <label
            className="relative flex items-center gap-2"
            data-testid="sort-select-wrap"
          >
            <span className="hidden text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink-muted small:inline">
              {t("store.sortBy")}
            </span>
            <select
              value={currentRefinement ?? sortOptions[0].value}
              onChange={(event) => refine(event.target.value)}
              aria-label={t("store.sortBy")}
              data-testid="sort-select"
              className="h-10 cursor-pointer appearance-none border-b border-hairline bg-transparent pl-1 pr-6 text-[0.72rem] uppercase tracking-[0.12em] text-ink outline-none transition-colors duration-200 hover:border-gold-deep focus:border-gold-deep"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.label)}
                </option>
              ))}
            </select>
            <svg
              aria-hidden
              className="pointer-events-none absolute right-1 h-3 w-3 text-ink-muted"
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M2.5 4.5L6 8l3.5-3.5"
                stroke="currentColor"
                strokeWidth="1.2"
              />
            </svg>
          </label>

          {/* Trigger « Filtres » — tous viewports, badge du nombre actif (LV) */}
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            data-testid="open-filters-button"
            className="flex h-10 shrink-0 items-center gap-2 border border-hairline px-4 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
          >
            {t("store.filter")}
            {activeCount > 0 && (
              <span
                data-testid="filters-count-badge"
                className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-deep px-1 text-[0.58rem] font-semibold text-ivory"
              >
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <FiltersDrawer
        currencyCode={currencyCode}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
      />
    </>
  )
}

export default StoreToolbar