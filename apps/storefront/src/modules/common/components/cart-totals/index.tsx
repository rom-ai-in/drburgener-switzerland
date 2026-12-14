"use client"

import { useT } from "@lib/i18n"
import { convertToLocale } from "@lib/util/money"
import React from "react"

type CartTotalsProps = {
  totals: {
    total?: number | null
    subtotal?: number | null
    tax_total?: number | null
    currency_code: string
    item_subtotal?: number | null
    shipping_subtotal?: number | null
    discount_subtotal?: number | null
  }
}

// Pratique suisse : les prix sont TTC — la TVA 8.1 % est extraite du total
// (taux contenu = 0.081 / 1.081) et affichée à titre informatif.
const VAT_CONTAINED = 0.081 / 1.081

const CartTotals: React.FC<CartTotalsProps> = ({ totals }) => {
  const t = useT()
  const {
    currency_code,
    total,
    item_subtotal,
    shipping_subtotal,
    discount_subtotal,
  } = totals

  const vatAmount = Math.round((total ?? 0) * VAT_CONTAINED)

  return (
    <div>
      <div className="flex flex-col gap-y-2 txt-medium text-ui-fg-subtle ">
        <div className="flex items-center justify-between">
          <span>{t("cart.subtotal")}</span>
          <span data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {convertToLocale({ amount: item_subtotal ?? 0, currency_code })}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>{t("cart.shipping")}</span>
          <span data-testid="cart-shipping" data-value={shipping_subtotal || 0}>
            {convertToLocale({ amount: shipping_subtotal ?? 0, currency_code })}
          </span>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-center justify-between">
            <span>{t("cart.discount")}</span>
            <span
              className="text-ui-fg-interactive"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              -{" "}
              {convertToLocale({
                amount: discount_subtotal ?? 0,
                currency_code,
              })}
            </span>
          </div>
        )}
        <div
          className="flex items-center justify-between"
          data-testid="cart-vat"
        >
          <span>{t("vat.label")}</span>
          <span>
            {convertToLocale({ amount: vatAmount, currency_code })}
          </span>
        </div>
      </div>
      <div className="h-px w-full border-b border-hairline my-4" />
      <div className="flex items-center justify-between text-ui-fg-base mb-2 txt-medium ">
        <span>{t("cart.total")}</span>
        <span
          className="txt-xlarge-plus"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {convertToLocale({ amount: total ?? 0, currency_code })}
        </span>
      </div>
      <div className="h-px w-full border-b border-hairline mt-4" />
    </div>
  )
}

export default CartTotals
