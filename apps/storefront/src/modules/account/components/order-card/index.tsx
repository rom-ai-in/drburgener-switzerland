import { resolveLocale, serverT } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

// Libellés de statut = clés i18n.
const STATUS_LABEL_KEY: Record<string, string> = {
  completed: "account.status.completed",
  pending: "account.status.pending",
  requires_action: "account.status.requiresAction",
  shipped: "account.status.shipped",
  canceled: "account.status.canceled",
}

const OrderCard = async ({ order }: OrderCardProps) => {
  const locale = await resolveLocale()
  const t = serverT(locale)

  const numberOfLines =
    order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0

  const formattedDate = new Date(order.created_at).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const statusKey = STATUS_LABEL_KEY[order.status ?? ""]

  return (
    <article className="flex flex-col gap-y-6 py-8" data-testid="order-card">
      {/* En-tête : n° + date + statut */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2 className="t-item-title">
            {t("account.orderNo")}&nbsp;
            <span data-testid="order-display-id">
              {String(order.display_id).padStart(3, "0")}
            </span>
          </h2>
          <span className="t-label" data-testid="order-created-at">
            {formattedDate}
          </span>
        </div>
        <span className="t-eyebrow">
          {statusKey ? t(statusKey) : order.status}
        </span>
      </div>

      {/* Articles */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 small:grid-cols-4">
        {order.items?.slice(0, 4).map((i) => {
          return (
            <div key={i.id} className="flex min-w-0 flex-col gap-y-3" data-testid="order-item">
              <Thumbnail thumbnail={i.thumbnail} images={[]} size="full" />
              <div className="flex flex-col gap-y-1">
                <span className="t-product-name break-words" data-testid="item-title">
                  {i.title}
                </span>
                <span className="t-meta">
                  {t("common.quantity")}&nbsp;
                  <span data-testid="item-quantity">{i.quantity}</span>
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pied : total + lien */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-hairline pt-5">
        <div className="flex items-baseline gap-x-5">
          <span className="text-sm font-medium text-ink" data-testid="order-amount">
            {convertToLocale({
              amount: order.total,
              currency_code: order.currency_code,
            })}
          </span>
          <span className="t-label">
            {t("account.pieces", { count: numberOfLines })}
          </span>
        </div>
        <LocalizedClientLink
          href={`/account/orders/details/${order.id}`}
          className="t-link"
          data-testid="order-details-link"
        >
          {t("account.orders.view")}
        </LocalizedClientLink>
      </div>
    </article>
  )
}

export default OrderCard
