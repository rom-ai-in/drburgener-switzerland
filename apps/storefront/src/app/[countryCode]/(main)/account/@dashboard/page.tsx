import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { listOrders } from "@lib/data/orders"
import { getServerT } from "@lib/i18n/server"
import Overview from "@modules/account/components/overview"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("account.myAccount"),
    description: t("account.meta.overview"),
  }
}

export default async function OverviewTemplate() {
  const customer = await retrieveCustomer().catch(() => null)
  const orders = (await listOrders().catch(() => null)) || null

  if (!customer) {
    notFound()
  }

  return <Overview customer={customer} orders={orders} />
}
