"use client"

import { useToggleRefinement } from "react-instantsearch"

import { useT } from "@lib/i18n"
import { priceAttribute } from "@lib/search-client"
import { clx } from "@modules/common/components/ui"

// Séparation hairline (voir refinement-group.tsx).
const SECTION = "border-t border-hairline py-6 first:border-t-0 first:pt-0"

/**
 * Narrows to products whose calculated price is below their original in the
 * region's currency. Hides itself when nothing is discounted, which is the
 * case until a price list applies to some product.
 */
const OnSaleToggle = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  const { value, refine, canRefine } = useToggleRefinement({
    attribute: priceAttribute("on_sale", currencyCode),
    on: true,
  })

  if (!canRefine) {
    return null
  }

  return (
    <div className={clx(SECTION)}>
      <span className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
        {t("store.offer")}
      </span>
      <label className="group mt-3 flex cursor-pointer items-center justify-between gap-x-3">
        <span className="flex items-center gap-x-3">
          <span
            aria-hidden
            className={clx(
              "relative h-4 w-[30px] border transition-colors duration-200",
              value.isRefined
                ? "border-gold-deep bg-gold-deep"
                : "border-ink-muted/60 group-hover:border-ink"
            )}
          >
            <span
              className={clx(
                "absolute top-[2px] h-[10px] w-[10px] transition-all duration-200 ease-luxury",
                value.isRefined
                  ? "left-[16px] bg-ivory-paper"
                  : "left-[2px] bg-ink-muted/60"
              )}
            />
          </span>
          <span className="text-[0.78rem] text-ink-soft transition-colors duration-200 group-hover:text-ink">
            {t("store.onSaleOnly")}
          </span>
        </span>
        {typeof value.count === "number" && (
          <span className="text-[0.68rem] text-ink-muted">
            ({value.count})
          </span>
        )}
        <input
          type="checkbox"
          checked={value.isRefined}
          onChange={() => refine(value)}
          className="sr-only"
          data-testid="on-sale-toggle"
        />
      </label>
    </div>
  )
}

export default OnSaleToggle
