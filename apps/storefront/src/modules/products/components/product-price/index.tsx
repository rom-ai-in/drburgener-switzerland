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
    return <div className="block w-32 h-9 bg-ivory-deep animate-pulse" />
  }

  const vatAmount = Math.round(
    selectedPrice.calculated_price_number * VAT_RATE
  )

  return (
    <div className="flex flex-col text-ink">
      <span
        className={clx("font-display text-3xl font-light leading-none", {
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
          <p className="mt-2 text-meta text-ink-muted">
            <span>{t("store.offer")} </span>
            <span
              className="line-through"
              data-testid="original-product-price"
              data-value={selectedPrice.original_price_number}
            >
              {selectedPrice.original_price}
            </span>
          </p>
          <span className="text-gold-deep">
            -{selectedPrice.percentage_diff}%
          </span>
        </>
      )}
      <span
        className="mt-2.5 t-meta"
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
