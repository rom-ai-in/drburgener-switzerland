import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listOrders } from "@lib/data/orders"
import { getServerT } from "@lib/i18n/server"
import AccountPageHeader from "@modules/account/components/account-page-header"
import OrderOverview from "@modules/account/components/order-overview"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("account.orders"),
    description: t("account.meta.orders"),
  }
}

export default async function Orders() {
  const orders = await listOrders()

  if (!orders) {
    notFound()
  }

  const t = await getServerT()

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <AccountPageHeader
        eyebrow={t("account.orders.eyebrow")}
        title={t("account.orders")}
        copy={t("account.orders.copy")}
      />
      <OrderOverview orders={orders} />
    </div>
  )
}
