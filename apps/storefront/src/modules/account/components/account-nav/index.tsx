"use client"

import { ArrowRightOnRectangle } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import MapPin from "@modules/common/icons/map-pin"
import Package from "@modules/common/icons/package"
import User from "@modules/common/icons/user"

const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const t = useT()
  const { countryCode } = useParams() as { countryCode: string }

  const handleLogout = async () => {
    await signout(countryCode)
  }

  return (
    <div>
      {/* Mobile */}
      <div className="small:hidden" data-testid="mobile-account-nav">
        {route !== `/${countryCode}/account` ? (
          <LocalizedClientLink
            href="/account"
            className="flex items-center gap-x-2 py-2 text-[0.8rem] uppercase tracking-[0.18em] text-ink-soft"
            data-testid="account-main-link"
          >
            <>
              <ChevronDown className="transform rotate-90" />
              <span>{t("account.myAccount")}</span>
            </>
          </LocalizedClientLink>
        ) : (
          <>
            <div className="mb-6 px-8">
              <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
                {t("account.myAccount")}
              </span>
              <p className="mt-1 font-display text-xl font-light text-ink">
                {t("account.hello", { name: customer?.first_name ?? "" })}
              </p>
            </div>
            <div className="text-base-regular">
              <ul>
                <li>
                  <LocalizedClientLink
                    href="/account/profile"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-[0.8rem] uppercase tracking-[0.16em] text-ink-soft"
                    data-testid="profile-link"
                  >
                    <>
                      <div className="flex items-center gap-x-3">
                        <User size={18} />
                        <span>{t("account.profile")}</span>
                      </div>
                      <ChevronDown className="transform -rotate-90" />
                    </>
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/addresses"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-[0.8rem] uppercase tracking-[0.16em] text-ink-soft"
                    data-testid="addresses-link"
                  >
                    <>
                      <div className="flex items-center gap-x-3">
                        <MapPin size={18} />
                        <span>{t("account.addresses")}</span>
                      </div>
                      <ChevronDown className="transform -rotate-90" />
                    </>
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/orders"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-[0.8rem] uppercase tracking-[0.16em] text-ink-soft"
                    data-testid="orders-link"
                  >
                    <div className="flex items-center gap-x-3">
                      <Package size={18} />
                      <span>{t("account.orders")}</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </LocalizedClientLink>
                </li>
                <li>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between border-b border-hairline px-8 py-4 text-[0.8rem] uppercase tracking-[0.16em] text-ink-muted"
                    onClick={handleLogout}
                    data-testid="logout-button"
                  >
                    <div className="flex items-center gap-x-3">
                      <ArrowRightOnRectangle size={18} />
                      <span>{t("account.logout")}</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </button>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden small:block" data-testid="account-nav">
        <div>
          <div className="pb-7">
            <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
              {t("account.myAccount")}
            </span>
            <p className="mt-2 font-display text-xl font-light text-ink">
              {t("account.hello", { name: customer?.first_name ?? "" })}
            </p>
          </div>
          <ul className="flex flex-col">
            <li className="border-b border-hairline">
              <AccountNavLink
                href="/account"
                route={route!}
                data-testid="overview-link"
              >
                {t("account.overview")}
              </AccountNavLink>
            </li>
            <li className="border-b border-hairline">
              <AccountNavLink
                href="/account/profile"
                route={route!}
                data-testid="profile-link"
              >
                {t("account.profile")}
              </AccountNavLink>
            </li>
            <li className="border-b border-hairline">
              <AccountNavLink
                href="/account/addresses"
                route={route!}
                data-testid="addresses-link"
              >
                {t("account.addresses")}
              </AccountNavLink>
            </li>
            <li className="border-b border-hairline">
              <AccountNavLink
                href="/account/orders"
                route={route!}
                data-testid="orders-link"
              >
                {t("account.orders")}
              </AccountNavLink>
            </li>
            <li>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-x-3 py-4 text-[0.8rem] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-gold-deep"
                data-testid="logout-button"
              >
                <ArrowRightOnRectangle size={16} />
                <span>{t("account.logout")}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

type AccountNavLinkProps = {
  href: string
  route: string
  children: React.ReactNode
  "data-testid"?: string
}

const AccountNavLink = ({
  href,
  route,
  children,
  "data-testid": dataTestId,
}: AccountNavLinkProps) => {
  const { countryCode }: { countryCode: string } = useParams()

  const active = route.split(countryCode)[1] === href
  return (
    <LocalizedClientLink
      href={href}
      className={clx(
        "flex items-center py-4 text-[0.8rem] uppercase tracking-[0.16em] transition-colors",
        active ? "text-gold-deep" : "text-ink-soft hover:text-gold-deep"
      )}
      data-testid={dataTestId}
    >
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav