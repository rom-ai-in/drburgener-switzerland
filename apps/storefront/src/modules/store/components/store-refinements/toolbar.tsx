"use client"

import { useSortBy, useStats } from "react-instantsearch"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"
import { getSortOptions } from "./attributes"

/**
 * Tri — boutons compactes (façon PLP maison de luxe), l'état actif dérive
 * de la valeur de tri courante d'InstantSearch.
 */
export const SortButtons = ({
  currencyCode,
  className,
}: {
  currencyCode: string
  className?: string
}) => {
  const t = useT()
  const items = getSortOptions(currencyCode)
  const { currentRefinement, refine } = useSortBy({ items })

  return (
    <div
      className={clx("flex flex-wrap items-center gap-2", className)}
      role="group"
      aria-label={t("store.filterAndSort")}
    >
      {items.map((item, i) => {
        const isActive = currentRefinement
          ? currentRefinement === item.value
          : i === 0 // par défaut InstantSearch trie sur la pertinence
        return (
          <button
            key={item.value}
            type="button"
            onClick={() => refine(item.value)}
            aria-pressed={isActive}
            data-testid="sort-button"
            className={clx(
              "whitespace-nowrap border px-3.5 py-2 text-[0.62rem] font-medium uppercase tracking-[0.16em] transition-colors duration-200",
              isActive
                ? "border-gold-deep bg-ivory-deep text-gold-deep"
                : "border-hairline text-ink-muted hover:border-gold-soft hover:text-ink"
            )}
          >
            {t(item.label)}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Barre d'outils au-dessus de la grille : comptage de résultats à gauche,
 * tri à droite (desktop), bouton « Filter » (mobile, ouvre l'overlay).
 */
export const StoreToolbar = ({
  currencyCode,
  onOpenFilters,
}: {
  currencyCode: string
  onOpenFilters: () => void
}) => {
  const t = useT()
  const stats = useStats()
  const nbHits =
    typeof stats?.nbHits === "number" ? (stats.nbHits as number) : null

  return (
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

      <div className="flex items-center gap-3">
        <SortButtons
          currencyCode={currencyCode}
          className="hidden small:flex"
        />
        <button
          type="button"
          onClick={onOpenFilters}
          data-testid="open-filters-button"
          className="flex h-10 items-center gap-2 border border-hairline px-4 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep small:hidden"
        >
          {t("store.filter")}
        </button>
      </div>
    </div>
  )
}

export default StoreToolbar
