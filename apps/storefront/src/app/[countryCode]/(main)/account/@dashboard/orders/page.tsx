import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import { getServerT } from "@lib/i18n/server"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  const t = await getServerT()

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <div className="mb-10">
        <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
          {t("account.orders.eyebrow")}
        </span>
        <h1 className="mt-3 font-display text-4xl font-light text-ink">
          {t("account.orders")}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
          {t("account.orders.copy")}
        </p>
      </div>
      <OrderOverview orders={orders} />
    </div>
  )
}