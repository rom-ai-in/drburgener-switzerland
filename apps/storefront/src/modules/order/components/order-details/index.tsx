"use client"

import { HttpTypes } from "@medusajs/types"
import { useLocale, useT } from "@lib/i18n"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

/** Référence commande : n°, date, e-mail ; statuts localisés (clé order.status.*). */
const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const t = useT()
  const locale = useLocale()
  // les libellés du dictionnaire portent un « : » final (usage en ligne) — retiré en grille
  const label = (key: string) => t(key).replace(/\s*[:：]\s*$/, "")
  const status = (kind: "fulfillment" | "payment", value?: string | null) => {
    if (!value) return "—"
    const key = `order.status.${kind}.${value}`
    const label = t(key)
    return label === key ? value.split("_").join(" ") : label
  }

  return (
    <section>
      <dl className="grid grid-cols-1 gap-6 xsmall:grid-cols-2 small:grid-cols-3">
        <div className="flex flex-col gap-y-1">
          <dt className="t-label">{label("order.orderNumber")}</dt>
          <dd className="font-display text-2xl font-light text-ink" data-testid="order-id">
            {order.display_id}
          </dd>
        </div>
        <div className="flex flex-col gap-y-1">
          <dt className="t-label">{label("order.orderDate")}</dt>
          <dd className="text-sm text-ink-soft" data-testid="order-date">
            {new Date(order.created_at).toLocaleDateString(locale, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </dd>
        </div>
        {showStatus && (
          <>
            <div className="flex flex-col gap-y-1">
              <dt className="t-label">{label("order.orderStatus")}</dt>
              <dd className="text-sm text-ink-soft" data-testid="order-status">
                {status("fulfillment", order.fulfillment_status)}
              </dd>
            </div>
            <div className="flex flex-col gap-y-1">
              <dt className="t-label">{label("order.paymentStatus")}</dt>
              <dd className="text-sm text-ink-soft" data-testid="order-payment-status">
                {status("payment", order.payment_status)}
              </dd>
            </div>
          </>
        )}
      </dl>
      <p className="mt-6 t-body">{t("order.sentTo", { email: order.email ?? "" })}</p>
    </section>
  )
}

export default OrderDetails
