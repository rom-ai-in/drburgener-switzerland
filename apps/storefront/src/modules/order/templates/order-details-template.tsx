"use client"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import ShippingDetails from "@modules/order/components/shipping-details"
import { useT } from "@lib/i18n"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  const t = useT()
  return (
    <div className="flex flex-col gap-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div>
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
            {t("order.yourOrder")}
          </span>
          <h1 className="mt-2 font-display text-4xl font-light text-ink">
            {t("account.orderNo")}&nbsp;
            {String(order.display_id).padStart(3, "0")}
          </h1>
        </div>
        <LocalizedClientLink
          href="/account/orders"
          className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
          data-testid="back-to-overview-button"
        >
          ←&nbsp;{t("order.backToOrders")}
        </LocalizedClientLink>
      </div>

      <div
        className="flex w-full flex-col gap-y-10"
        data-testid="order-details-container"
      >
        <OrderDetails order={order} showStatus />
        <Items order={order} />
        <ShippingDetails order={order} />
        <OrderSummary order={order} />
        <Help />
      </div>
    </div>
  )
}

export default OrderDetailsTemplate
