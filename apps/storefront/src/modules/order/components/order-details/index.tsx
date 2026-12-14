"use client"

import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"
import { useLocale, useT } from "@lib/i18n"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const t = useT()
  const locale = useLocale()
  const formatStatus = (str: string) => {
    const formatted = str.split("_").join(" ")

    return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
  }

  return (
    <div>
      <Text className="text-[0.9rem] leading-6 text-ink-soft">
        {t("order.sentTo", { email: order.email ?? "" })}
      </Text>
      <Text className="mt-2 text-[0.9rem] text-ink-soft">
        {t("order.orderDate")}{" "}
        <span data-testid="order-date">
          {new Date(order.created_at).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
        </span>
      </Text>
      <Text className="mt-2 text-[0.9rem] text-gold-deep">
        {t("order.orderNumber")}{" "}
        <span data-testid="order-id">{order.display_id}</span>
      </Text>

      <div className="flex items-center text-compact-small gap-x-4 mt-4">
        {showStatus && (
          <>
            <Text className="text-[0.85rem] text-ink-soft">
              {t("order.orderStatus")}{" "}
              <span className="text-ink" data-testid="order-status">
                {formatStatus(order.fulfillment_status ?? "")}
              </span>
            </Text>
            <Text className="text-[0.85rem] text-ink-soft">
              {t("order.paymentStatus")}{" "}
              <span className="text-ink" data-testid="order-payment-status">
                {formatStatus(order.payment_status ?? "")}
              </span>
            </Text>
          </>
        )}
      </div>
    </div>
  )
}

export default OrderDetails
