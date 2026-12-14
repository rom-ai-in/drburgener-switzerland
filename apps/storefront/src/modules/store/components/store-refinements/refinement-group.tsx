"use client"

import clsx from "clsx"
import { useRefinementList } from "react-instantsearch"

type RefinementGroupProps = {
  attribute: string
  title: string
}

/**
 * Groupe de facettes générique (collections/labels) — lignes LV :
 * libellé à gauche, compte à droite, sélection = or + soulignement fin.
 * Séparation hairline ; le bloc se retire silencieusement quand la facette
 * est vide (pas de bordure orpheline).
 */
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
    <div className="flex flex-col gap-y-1 border-t border-hairline py-6 first:border-t-0 first:pt-0">
      <span className="mb-2 text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
        {title}
      </span>
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item.value}>
            <label className="group flex cursor-pointer items-center justify-between gap-x-3 py-[0.55rem]">
              <span
                className={clsx(
                  "min-w-0 break-words text-[0.8rem] leading-snug transition-colors duration-200",
                  item.isRefined
                    ? "font-medium text-gold-deep underline decoration-gold-soft underline-offset-4"
                    : "text-ink-soft group-hover:text-ink",
                )}
              >
                {item.label}
              </span>
              <span className="shrink-0 text-[0.68rem] tabular-nums text-ink-muted">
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