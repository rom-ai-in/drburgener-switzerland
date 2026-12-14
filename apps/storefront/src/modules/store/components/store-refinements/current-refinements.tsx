"use client"

import clsx from "clsx"
import { XMarkMini } from "@medusajs/icons"
import { useClearRefinements, useCurrentRefinements } from "react-instantsearch"

import { indexedCurrency, priceAttribute } from "@lib/search-client"
import { useT } from "@lib/i18n"
import type { TFunc } from "@lib/i18n/core"
import { convertToLocale } from "@lib/util/money"
import {
  CATEGORY_ATTRIBUTE,
  LABELS_ATTRIBUTE,
  OPTION_VALUES_ATTRIBUTE,
} from "./attributes"

// Séparation hairline (voir refinement-group.tsx).
const SECTION = "border-t border-hairline py-6 first:border-t-0 first:pt-0"

type Refinement = ReturnType<
  typeof useCurrentRefinements
>["items"][number]["refinements"][number]

/**
 * What a single refinement reads as on its chip. The raw label is the facet
 * value, which is the option's `Size:M` form for options and a bare `true` for
 * the on-sale toggle — neither says what it filters on out of context.
 */
function refinementLabel(
  refinement: Refinement,
  currencyCode: string,
  t: TFunc
) {
  const { attribute, label, value, operator } = refinement

  if (attribute === OPTION_VALUES_ATTRIBUTE) {
    const separator = String(value).indexOf(":")

    return separator < 1
      ? label
      : `${String(value).slice(0, separator)}: ${String(value).slice(
          separator + 1
        )}`
  }

  if (attribute === priceAttribute("on_sale", currencyCode)) {
    return t("store.offer")
  }

  if (attribute === priceAttribute("min_price", currencyCode)) {
    const amount = convertToLocale({
      amount: Number(value),
      currency_code: indexedCurrency(currencyCode),
      maximumFractionDigits: 0,
    })

    return operator === "<=" || operator === "<"
      ? `${t("store.upTo")} ${amount}`
      : `${t("common.from")} ${amount}`
  }

  if (attribute === CATEGORY_ATTRIBUTE) {
    return `${t("store.category")}: ${label}`
  }

  if (attribute === LABELS_ATTRIBUTE) {
    return `${t("store.labels")}: ${label}`
  }

  return label
}

/**
 * Every active refinement as a chip that drops it, above the filters that set
 * them. The free-text query is excluded by the connector's own defaults, so
 * only what the sidebar controls shows up here.
 */
const CurrentRefinements = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  const { items, refine } = useCurrentRefinements()
  const { canRefine: canClearAll, refine: clearAll } = useClearRefinements()

  const refinements = items.flatMap((item) => item.refinements)

  if (!refinements.length) {
    return null
  }

  return (
    <div
      className={clsx(SECTION, "flex flex-col gap-y-3")}
      data-testid="current-refinements"
    >
      <div className="flex items-center justify-between gap-x-2">
        <span className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
          {t("common.appliedFilters")}
        </span>
        {canClearAll && (
          <button
            onClick={clearAll}
            className="text-[0.66rem] uppercase tracking-[0.16em] text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
            data-testid="clear-refinements"
          >
            {t("common.clearAll")}
          </button>
        )}
      </div>

      <ul className="flex flex-wrap gap-2">
        {refinements.map((refinement) => {
          const label = refinementLabel(refinement, currencyCode, t)

          return (
            <li
              key={`${refinement.attribute}:${refinement.operator ?? ""}:${
                refinement.value
              }`}
            >
              <button
                onClick={() => refine(refinement)}
                aria-label={`${t("common.remove")} ${label}`}
                className="flex h-8 items-center gap-x-1.5 border border-hairline px-3 text-[0.7rem] tracking-[0.04em] text-ink-soft transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
                data-testid="remove-refinement"
              >
                {label}
                <XMarkMini className="text-ink-muted" />
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default CurrentRefinements
