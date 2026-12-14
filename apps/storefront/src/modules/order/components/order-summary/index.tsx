"use client"

import { convertToLocale } from "@lib/util/money"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"

// Pratique suisse : prix TTC — la TVA 8.1 % est extraite du total.
const VAT_CONTAINED = 0.081 / 1.081

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const t = useT()
  const getAmount = (amount?: number | null) => {
    if (!amount) {
      return
    }

    return convertToLocale({
      amount,
      currency_code: order.currency_code,
    })
  }

  const vatAmount = Math.round((order.total ?? 0) * VAT_CONTAINED)

  return (
    <div className="border-t border-hairline pt-8">
      <h2 className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
        {t("order.summaryTitle")}
      </h2>
      <div className="mt-5 flex flex-col gap-y-2.5 text-sm text-ink-soft">
        <div className="flex items-center justify-between">
          <span>{t("cart.subtotal")}</span>
          <span className="text-ink">{getAmount(order.subtotal)}</span>
        </div>
        {order.discount_total > 0 && (
          <div className="flex items-center justify-between">
            <span>{t("cart.discount")}</span>
            <span>- {getAmount(order.discount_total)}</span>
          </div>
        )}
        {order.gift_card_total > 0 && (
          <div className="flex items-center justify-between">
            <span>{t("order.giftCard")}</span>
            <span>- {getAmount(order.gift_card_total)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span>{t("cart.shipping")}</span>
          <span className="text-ink">{getAmount(order.shipping_total)}</span>
        </div>
        <div
          className="flex items-center justify-between"
          data-testid="order-vat"
        >
          <span>{t("vat.label")}</span>
          <span className="text-ink">
            {convertToLocale({
              amount: vatAmount,
              currency_code: order.currency_code,
            })}
          </span>
        </div>
      </div>
      <div className="my-5 h-px w-full bg-hairline" />
      <div className="flex items-center justify-between">
        <span className="font-display text-xl font-light text-ink">
          {t("cart.total")}
        </span>
        <span className="font-display text-xl font-light text-gold-deep">
          {getAmount(order.total)}
        </span>
      </div>
    </div>
  )
}

export default OrderSummary
