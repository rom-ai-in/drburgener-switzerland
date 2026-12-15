import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { getServerT } from "@lib/i18n/server"
import {
  PoliciesUnavailable,
  PolicyPage,
  ShippingSummary,
} from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("policies.shipping.title"),
    description: t("policies.shipping.metaDescription"),
  }
}

export default async function ShippingPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current, currencyCode } = await getStorePolicies(countryCode)
  const t = await getServerT()

  return (
    <PolicyPage title={t("policies.shipping.title")}>
      {current ? (
        <>
          <p>
            {t("policies.shipping.intro", { country: countryCode.toUpperCase() })}
          </p>
          <ShippingSummary policies={current} currencyCode={currencyCode} />
          <p className="text-ink-muted">
            {t("policies.shipping.checkoutNote")}
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
