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

/** Totaux canoniques : lignes 14 px, un filet, total en Cormorant. Aucun filet de bord. */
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
  const money = (amount?: number | null) =>
    convertToLocale({ amount: amount ?? 0, currency_code })

  return (
    <div>
      <dl className="flex flex-col gap-y-3 text-sm text-ink-soft">
        <div className="flex items-center justify-between gap-x-4">
          <dt>{t("cart.subtotal")}</dt>
          <dd data-testid="cart-subtotal" data-value={item_subtotal || 0}>
            {money(item_subtotal)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-x-4">
          <dt>{t("cart.shipping")}</dt>
          <dd data-testid="cart-shipping" data-value={shipping_subtotal || 0}>
            {money(shipping_subtotal)}
          </dd>
        </div>
        {!!discount_subtotal && (
          <div className="flex items-center justify-between gap-x-4">
            <dt>{t("cart.discount")}</dt>
            <dd
              className="text-gold-deep"
              data-testid="cart-discount"
              data-value={discount_subtotal || 0}
            >
              − {money(discount_subtotal)}
            </dd>
          </div>
        )}
        <div
          className="flex items-center justify-between gap-x-4"
          data-testid="cart-vat"
        >
          <dt>{t("vat.label")}</dt>
          <dd>{money(vatAmount)}</dd>
        </div>
      </dl>
      <div className="mt-5 flex items-baseline justify-between gap-x-4 border-t border-hairline pt-5 text-ink">
        <span className="t-label text-ink">{t("cart.total")}</span>
        <span
          className="font-display text-2xl font-light leading-none"
          data-testid="cart-total"
          data-value={total || 0}
        >
          {money(total)}
        </span>
      </div>
    </div>
  )
}

export default CartTotals
