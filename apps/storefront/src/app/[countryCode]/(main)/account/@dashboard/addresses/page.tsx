import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import { getServerT } from "@lib/i18n/server"
import AccountPageHeader from "@modules/account/components/account-page-header"
import AddressBook from "@modules/account/components/address-book"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("account.addresses"),
    description: t("account.meta.addresses"),
  }
}

export default async function Addresses(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params
  const customer = await retrieveCustomer()
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  const t = await getServerT()

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <AccountPageHeader
        eyebrow={t("account.addresses.eyebrow")}
        title={t("account.addresses")}
        copy={t("account.addresses.copy")}
      />
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
