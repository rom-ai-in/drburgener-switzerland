import React from "react"

import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import AccountNav from "../components/account-nav"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout = async ({ customer, children }: AccountLayoutProps) => {
  const t = await getServerT()

  return (
    <div className="flex-1 bg-ivory-paper" data-testid="account-page">
      <div className="content-container section mx-auto flex max-w-6xl flex-col">
        <div className="grid grid-cols-1 gap-x-16 small:grid-cols-[220px_minmax(0,1fr)]">
          {customer && (
            <div className="mb-10 small:mb-0">
              <AccountNav customer={customer} />
            </div>
          )}
          <div
            className={
              customer ? "min-w-0 flex-1" : "min-w-0 flex-1 small:col-span-2"
            }
          >
            {children}
          </div>
        </div>

        {/* Conseil client — encart avec padding interne (règle d'or) */}
        <aside className="panel-quiet mt-16 flex flex-col gap-y-6 small:mt-20 small:flex-row small:items-center small:justify-between small:gap-x-12">
          <div className="max-w-md">
            <span className="t-eyebrow">{t("account.advisory.eyebrow")}</span>
            <h2 className="t-block-title mt-3">{t("account.advisory.title")}</h2>
            <p className="t-body mt-2">{t("account.advisory.copy")}</p>
          </div>
          <LocalizedClientLink
            href="/contact"
            className="t-link self-start small:self-auto"
            data-testid="account-contact-link"
          >
            {t("account.advisory.cta")}
          </LocalizedClientLink>
        </aside>
      </div>
    </div>
  )
}

export default AccountLayout
