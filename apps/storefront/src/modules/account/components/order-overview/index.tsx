import OrderCard from "../order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  if (orders?.length) {
    return (
      <div className="flex w-full flex-col divide-y divide-hairline">
        {orders.map((o) => (
          <OrderCard key={o.id} order={o} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="flex w-full flex-col items-center gap-y-5 py-20 text-center"
      data-testid="no-orders-container"
    >
      <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
        Your history
      </span>
      <h2 className="font-display text-3xl font-light text-ink">
        No orders yet
      </h2>
      <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
        Your Dr Burgener order history will appear here. Discover our Swiss
        longevity rituals and begin your journey.
      </p>
      <div className="mt-3">
        <LocalizedClientLink
          href="/"
          passHref
          className="inline-block border border-ink px-9 py-3.5 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-ivory-paper"
          data-testid="continue-shopping-button"
        >
          Discover the collections
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderOverview