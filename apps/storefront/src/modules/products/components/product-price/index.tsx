"use client"

import { clx } from "@modules/common/components/ui"

import { useLocale, useT } from "@lib/i18n"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import { getNetContent, unitPrice } from "@lib/util/unit-price"
import { formatNet } from "@modules/products/components/product-proof/data"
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
  const locale = useLocale()
  const { cheapestPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : cheapestPrice

  if (!selectedPrice) {
    return <div className="block w-32 h-9 bg-ivory-deep animate-pulse" />
  }

  // Prix unitaire au litre / au kilo (OIP suisse art. 5, directive UE 98/6/CE)
  // — uniquement si le contenu net est connu (coffrets : rien).
  const net = getNetContent(product, variant?.title ?? product.variants?.[0]?.title)
  const unit = unitPrice(selectedPrice.calculated_price_number, net)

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
      {unit && (
        <span
          className="mt-2.5 text-xs text-ink-muted"
          data-testid="product-unit-price"
        >
          {formatNet(unit.net, locale)}
          {" · "}
          {t(unit.unitLabel === "l" ? "price.perLitre" : "price.perKilo", {
            amount: convertToLocale({
              amount: Math.round(unit.perUnit * 100) / 100,
              currency_code: selectedPrice.currency_code,
            }),
          })}
        </span>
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
