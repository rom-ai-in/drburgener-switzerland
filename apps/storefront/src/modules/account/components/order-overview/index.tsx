import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"

import OrderCard from "../order-card"

const OrderOverview = async ({
  orders,
}: {
  orders: HttpTypes.StoreOrder[]
}) => {
  if (orders?.length) {
    return (
      <div className="flex w-full flex-col divide-y divide-hairline border-t border-hairline">
        {orders.map((o) => (
          <OrderCard key={o.id} order={o} />
        ))}
      </div>
    )
  }

  const t = await getServerT()

  return (
    <div
      className="panel flex w-full flex-col items-center gap-y-5 text-center small:py-16"
      data-testid="no-orders-container"
    >
      <h2 className="t-block-title">{t("account.orders.empty")}</h2>
      <p className="t-body max-w-sm">{t("account.orders.emptyCopy")}</p>
      <LocalizedClientLink
        href="/store"
        className={buttonVariants({ variant: "secondary", className: "mt-3" })}
        data-testid="continue-shopping-button"
      >
        {t("account.orders.discover")}
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
