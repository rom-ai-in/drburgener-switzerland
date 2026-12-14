import { useMemo } from "react"

import Thumbnail from "@modules/products/components/thumbnail"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

// Libellés de statut = clés i18n (traduites via getServerT).
const STATUS_LABEL_KEY: Record<string, string> = {
  completed: "account.status.completed",
  pending: "account.status.pending",
  requires_action: "account.status.requiresAction",
  shipped: "account.status.shipped",
  canceled: "account.status.canceled",
}

const OrderCard = async ({ order }: OrderCardProps) => {
  const t = await getServerT()
  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const formattedDate = new Date(order.created_at).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })

  return (
    <div className="flex flex-col gap-y-6 py-8" data-testid="order-card">
      {/* Header: order no. + date + status */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex items-baseline gap-x-4">
          <span className="font-display text-2xl font-light text-ink">
            {t("account.orderNo")}&nbsp;
            <span data-testid="order-display-id">
              {String(order.display_id).padStart(3, "0")}
            </span>
          </span>
          <span
            className="text-[0.7rem] uppercase tracking-[0.2em] text-ink-muted"
            data-testid="order-created-at"
          >
            {formattedDate}
          </span>
        </div>
        <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
          {STATUS_LABEL_KEY[order.status ?? ""]
            ? t(STATUS_LABEL_KEY[order.status ?? ""])
            : order.status}
        </span>
      </div>

      {/* Items */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 small:grid-cols-4">
        {order.items?.slice(0, 4).map((i) => {
          return (
            <div
              key={i.id}
              className="flex flex-col gap-y-3"
              data-testid="order-item"
            >
              <Thumbnail thumbnail={i.thumbnail} images={[]} size="full" />
              <div className="flex flex-col gap-y-0.5">
                <span
                  className="text-sm leading-snug text-ink"
                  data-testid="item-title"
                >
                  {i.title}
                </span>
                <span className="text-xs text-ink-muted">
                  {t("common.quantity")}&nbsp;
                  <span data-testid="item-quantity">{i.quantity}</span>
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer: total + view link */}
      <div className="flex items-center justify-between border-t border-hairline pt-5">
        <div className="flex items-baseline gap-x-5">
          <span
            className="text-sm font-medium text-ink"
            data-testid="order-amount"
          >
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
          <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            {t("account.pieces", { count: numberOfLines })}
          </span>
        </div>
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep underline-offset-4 transition-colors hover:text-gold hover:underline"
          data-testid="order-details-link"
        >
          {t("account.orders.view")}
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard