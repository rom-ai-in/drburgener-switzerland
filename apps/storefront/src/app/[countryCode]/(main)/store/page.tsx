import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getRegion } from "@lib/data/regions"
import { getServerT } from "@lib/i18n/server"
import StoreTemplate from "@modules/store/templates"
import UniverseRail from "@modules/catalog/components/universe-rail"
import ContinueExploring from "@modules/catalog/components/continue-exploring"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("store.metaTitle"),
    description: t("store.metaDescription"),
  }
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  return (
    <StoreTemplate
      currencyCode={region.currency_code}
      universes={<UniverseRail />}
      after={<ContinueExploring countryCode={countryCode} showAlsoLike={false} />}
    />
  )
}
