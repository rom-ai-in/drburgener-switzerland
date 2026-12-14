"use client"

import { clx } from "@modules/common/components/ui"

import { useT } from "@lib/i18n"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

// Prix TTC pratique suisse : la TVA 8.1 % est incluse dans le prix affiché.
// Montant de TVA = prix × 0.081 / 1.081 (extraction du TTC).
const VAT_RATE = 0.081 / 1.081

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const t = useT()
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return <div className="block w-32 h-9 bg-gray-100 animate-pulse" />
  }

  const vatAmount = Math.round(
    selectedPrice.calculated_price_number * VAT_RATE
  )

  return (
    <div className="flex flex-col text-ink">
      <span
        className={clx("text-2xl font-light tracking-wide", {
          "text-gold-deep": selectedPrice.price_type === "sale",
        })}
      >
        {!variant && `${t("common.from")} `}
        <span
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
        >
          {selectedPrice.calculated_price}
        </span>
      </span>
      {selectedPrice.price_type === "sale" && (
        <>
          <p>
            <span className="text-ui-fg-subtle">{t("store.offer")}: </span>
            <span
              className="line-through"
              data-testid="original-product-price"
              data-value={selectedPrice.original_price_number}
            >
              {selectedPrice.original_price}
            </span>
          </p>
          <span className="text-ui-fg-interactive">
            -{selectedPrice.percentage_diff}%
          </span>
        </>
      )}
      <span
        className="mt-1.5 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink-muted"
        data-testid="product-vat-note"
      >
        {t("pdp.vatNote", {
          amount: convertToLocale({
            amount: vatAmount,
            currency_code: selectedPrice.currency_code,
          }),
        })}
      </span>
    </div>
  )
}
