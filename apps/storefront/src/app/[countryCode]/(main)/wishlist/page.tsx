import type { Metadata } from "next"

import { retrieveCustomer } from "@lib/data/customer"
import { getServerT } from "@lib/i18n/server"
import WishlistTemplate from "@modules/wishlist/templates/wishlist-template"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: `${t("wishlist.title")} | Dr Burgener Switzerland`,
    description: t("wishlist.metaDescription"),
    // page personnelle : jamais indexée
    robots: { index: false, follow: true },
  }
}

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ items?: string | string[] }>
}

export default async function WishlistPage({ searchParams }: Props) {
  const sp = await searchParams
  const items = Array.isArray(sp.items) ? sp.items.join(",") : sp.items
  const customer = await retrieveCustomer().catch(() => null)
  return <WishlistTemplate loggedIn={!!customer} sharedRaw={items} />
}
