import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { getServerT } from "@lib/i18n/server"
import { listRegions } from "@lib/data/regions"
import AccountPageHeader from "@modules/account/components/account-page-header"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import ProfilePhone from "@modules/account/components/profile-phone"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("account.profile"),
    description: t("account.meta.profile"),
  }
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const regions = await listRegions()

  if (!customer || !regions) {
    notFound()
  }

  const t = await getServerT()

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <AccountPageHeader
        eyebrow={t("account.profile.eyebrow")}
        title={t("account.profile")}
        copy={t("account.profile.copy")}
      />
      {/* Un seul filet par frontière : divide-y + filet haut/bas */}
      <div className="flex w-full flex-col divide-y divide-hairline border-y border-hairline">
        <div className="py-7">
          <ProfileName customer={customer} />
        </div>
        <div className="py-7">
          <ProfileEmail customer={customer} />
        </div>
        <div className="py-7">
          <ProfilePhone customer={customer} />
        </div>
        <div className="py-7">
          <ProfileBillingAddress customer={customer} regions={regions} />
        </div>
      </div>
    </div>
  )
}
