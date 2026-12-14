import React from "react"

import UnderlineLink from "@modules/common/components/interactive-link"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="flex-1 bg-ivory-paper" data-testid="account-page">
      <div className="content-container mx-auto flex w-full max-w-6xl flex-col py-14 small:py-20">
        <div className="grid grid-cols-1 gap-x-16 small:grid-cols-[220px_1fr]">
          <div className="mb-10 small:mb-0">
            {customer && <AccountNav customer={customer} />}
          </div>
          <div className="flex-1">{children}</div>
        </div>

        {/* Client advisory */}
        <div className="mt-16 flex flex-col gap-y-6 border-t border-hairline pt-10 small:flex-row small:items-center small:justify-between">
          <div className="max-w-md">
            <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
              Client Advisory
            </span>
            <h3 className="mt-3 font-display text-2xl font-light text-ink">
              Our maison at your service
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              A question about your order or a product? Our client advisors
              reply within 24 hours.
            </p>
          </div>
          <UnderlineLink href="/contact">Contact us</UnderlineLink>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout