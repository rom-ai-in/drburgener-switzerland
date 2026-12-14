"use client"

import { useState } from "react"
import { useCurrentRefinements, useStats } from "react-instantsearch"

import { useT } from "@lib/i18n"
import FiltersDrawer from "./filters-drawer"
import { SortButtons } from "./sort-buttons"

export { SortButtons }

/**
 * Barre d'outils au-dessus de la grille (stratégie full-page LV) :
 * comptage de résultats à gauche, tri (desktop) + trigger « Filtres »
 * avec badge du nombre de filtres actifs à droite. Le toolbar POSSÈDE
 * l'état du drawer de filtres (pattern drawer panier : state + Dialog
 * inline, aucun portal entre composants).
 */
export const StoreToolbar = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  const stats = useStats()
  const { items } = useCurrentRefinements()
  const activeCount = items.flatMap((item) => item.refinements).length
  const nbHits =
    typeof stats?.nbHits === "number" ? (stats.nbHits as number) : null
  const [filtersOpen, setFiltersOpen] = useState(false)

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

        <div className="flex w-full items-center gap-3 small:w-auto">
          <SortButtons
            currencyCode={currencyCode}
            className="hidden small:flex"
          />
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
                className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-deep px-1 text-[0.58rem] font-semibold text-white"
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
