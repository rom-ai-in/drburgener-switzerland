import { Metadata } from "next"
import { notFound } from "next/navigation"

import AddressBook from "@modules/account/components/address-book"

import { getRegion } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Addresses",
  description: "View your addresses",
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

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-10 flex flex-col gap-y-3">
        <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
          Your address book
        </span>
        <h1 className="font-display text-4xl font-light text-ink">Addresses</h1>
        <p className="max-w-lg text-sm leading-relaxed text-ink-soft">
          View and update your shipping addresses. Saved addresses are available
          at checkout.
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}