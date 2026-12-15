import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import { CONTACT } from "@lib/contact"
import { getServerT } from "@lib/i18n/server"
import RichContact from "@modules/policies/components/rich-contact"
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
      <p>{t("policies.shipping.p1")}</p>
      <p>{t("policies.shipping.p2")}</p>
      {current ? (
        <ShippingSummary policies={current} currencyCode={currencyCode} />
      ) : (
        <PoliciesUnavailable />
      )}
      <p>{t("policies.shipping.p3")}</p>
      <p>
        <RichContact
          text={t("policies.help")}
          email={
            <a href={`mailto:${CONTACT.email}`} className="t-link normal-case tracking-normal">
              {CONTACT.email}
            </a>
          }
          phone={
            <a href={CONTACT.phoneHref} className="t-link normal-case tracking-normal">
              {CONTACT.phoneLabel}
            </a>
          }
        />
      </p>
    </PolicyPage>
  )
}
