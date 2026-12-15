import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { getServerT } from "@lib/i18n/server"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("policies.returns.title"),
    description: t("policies.returns.metaDescription"),
  }
}

export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)
  const t = await getServerT()

  return (
    <PolicyPage title={t("policies.returns.title")}>
      {current ? (
        <>
          <p>
            {t("policies.returns.intro", {
              days: current.returnWindowDays,
            })}
          </p>
          <p>
            {current.freeReturns
              ? t("policies.returns.free")
              : t("policies.returns.paid")}
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
