"use client"

import { useSortBy } from "react-instantsearch"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"
import { getSortOptions } from "./attributes"

/**
 * Tri — boutons compacts (façon PLP maison de luxe), l'état actif dérive
 * de la valeur de tri courante d'InstantSearch. Utilisé par la toolbar
 * (desktop) et par le drawer de filtres (mobile).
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
      aria-label={t("store.sortBy")}
      data-testid="sort-buttons"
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

export default SortButtons
