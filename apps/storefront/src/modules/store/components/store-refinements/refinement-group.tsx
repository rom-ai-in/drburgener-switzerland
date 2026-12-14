"use client"

import clsx from "clsx"
import { useRefinementList } from "react-instantsearch"

type RefinementGroupProps = {
  attribute: string
  title: string
}

// Séparation hairline ; `first:` évite une bordure orpheline en tête de
// colonne (les blocs vides se retirent du DOM).
const SECTION = "border-t border-hairline py-6 first:border-t-0 first:pt-0"

const RefinementGroup = ({ attribute, title }: RefinementGroupProps) => {
  const { items, refine } = useRefinementList({
    attribute,
    limit: 20,
    sortBy: ["count:desc", "name:asc"],
  })

  if (!items.length) {
    return null
  }

  return (
    <div className={clsx(SECTION, "flex flex-col gap-y-3")}>
      <span className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
        {title}
      </span>
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item.value}>
            <label className="group flex cursor-pointer items-center justify-between gap-x-3 py-[0.42rem]">
              <span className="flex min-w-0 items-center gap-x-3">
                <span
                  aria-hidden
                  className={clsx(
                    "flex h-[13px] w-[13px] shrink-0 items-center justify-center border transition-colors duration-200",
                    item.isRefined
                      ? "border-gold-deep bg-gold-deep"
                      : "border-ink-muted/60 bg-transparent group-hover:border-ink"
                  )}
                >
                  {item.isRefined && (
                    <span className="h-[5px] w-[5px] bg-ivory-paper" />
                  )}
                </span>
                <span
                  className={clsx(
                    "min-w-0 break-words text-[0.78rem] transition-colors duration-200",
                    item.isRefined
                      ? "font-medium text-gold-deep"
                      : "text-ink-soft group-hover:text-ink"
                  )}
                >
                  {item.label}
                </span>
              </span>
              <span className="shrink-0 text-[0.68rem] text-ink-muted">
                ({item.count})
              </span>
              <input
                type="checkbox"
                checked={item.isRefined}
                onChange={() => refine(item.value)}
                className="sr-only"
                data-testid={`refinement-${attribute}`}
              />
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RefinementGroup
