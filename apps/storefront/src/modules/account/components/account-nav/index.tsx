"use client"

import { ArrowRightOnRectangle } from "@medusajs/icons"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import ChevronDown from "@modules/common/icons/chevron-down"
import MapPin from "@modules/common/icons/map-pin"
import Package from "@modules/common/icons/package"
import User from "@modules/common/icons/user"
import { HeartIcon } from "@modules/wishlist/components/wishlist-heart"

const MOBILE_ROW =
  "flex min-h-14 w-full items-center justify-between border-b border-hairline py-4 text-meta uppercase tracking-caps transition-colors hover:text-gold-deep"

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

  const greeting = (
    <>
      <span className="t-eyebrow">{t("account.myAccount")}</span>
      <p className="t-item-title mt-2 break-words">
        {t("account.hello", { name: customer?.first_name ?? "" })}
      </p>
    </>
  )

  return (
    <nav aria-label={t("account.myAccount")}>
      {/* Mobile */}
      <div className="small:hidden" data-testid="mobile-account-nav">
        {route !== `/${countryCode}/account` ? (
          <LocalizedClientLink
            href="/account"
            className="-ml-1 inline-flex min-h-11 items-center gap-x-2 text-meta uppercase tracking-caps text-ink-soft transition-colors hover:text-gold-deep"
            data-testid="account-main-link"
          >
            <ChevronDown className="rotate-90 rtl:-rotate-90" />
            <span>{t("account.myAccount")}</span>
          </LocalizedClientLink>
        ) : (
          <>
            <div className="mb-6">{greeting}</div>
            <ul className="border-t border-hairline text-ink-soft">
              {[
                { href: "/account/profile", icon: <User size={18} />, label: t("account.profile"), id: "profile-link" },
                { href: "/account/addresses", icon: <MapPin size={18} />, label: t("account.addresses"), id: "addresses-link" },
                { href: "/account/orders", icon: <Package size={18} />, label: t("account.orders"), id: "orders-link" },
                { href: "/wishlist", icon: <HeartIcon className="h-[18px] w-[18px]" />, label: t("wishlist.title"), id: "wishlist-link" },
              ].map((item) => (
                <li key={item.href}>
                  <LocalizedClientLink
                    href={item.href}
                    className={MOBILE_ROW}
                    data-testid={item.id}
                  >
                    <span className="flex items-center gap-x-3">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    <ChevronDown className="-rotate-90 rtl:rotate-90" />
                  </LocalizedClientLink>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className={clx(MOBILE_ROW, "text-ink-muted")}
                  onClick={handleLogout}
                  data-testid="logout-button"
                >
                  <span className="flex items-center gap-x-3">
                    <ArrowRightOnRectangle className="h-[18px] w-[18px]" />
                    <span>{t("account.logout")}</span>
                  </span>
                  <ChevronDown className="-rotate-90 rtl:rotate-90" />
                </button>
              </li>
            </ul>
          </>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden small:block" data-testid="account-nav">
        {/* le « Bonjour {prénom} » est porté par le titre de la vue d'ensemble */}
        <div className="pb-7">
          <span className="t-eyebrow">{t("account.myAccount")}</span>
        </div>
        <ul className="flex flex-col border-t border-hairline">
          <li className="border-b border-hairline">
            <AccountNavLink href="/account" route={route!} data-testid="overview-link">
              {t("account.overview")}
            </AccountNavLink>
          </li>
          <li className="border-b border-hairline">
            <AccountNavLink href="/account/profile" route={route!} data-testid="profile-link">
              {t("account.profile")}
            </AccountNavLink>
          </li>
          <li className="border-b border-hairline">
            <AccountNavLink href="/account/addresses" route={route!} data-testid="addresses-link">
              {t("account.addresses")}
            </AccountNavLink>
          </li>
          <li className="border-b border-hairline">
            <AccountNavLink href="/account/orders" route={route!} data-testid="orders-link">
              {t("account.orders")}
            </AccountNavLink>
          </li>
          <li className="border-b border-hairline">
            <AccountNavLink href="/wishlist" route={route!} data-testid="wishlist-link">
              {t("wishlist.title")}
            </AccountNavLink>
          </li>
          <li>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-x-3 py-4 text-meta uppercase tracking-caps text-ink-muted transition-colors hover:text-gold-deep"
              data-testid="logout-button"
            >
              <ArrowRightOnRectangle className="h-4 w-4" />
              <span>{t("account.logout")}</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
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

  const path = route.split(countryCode)[1]
  // « Commandes » reste actif sur le détail d'une commande
  const active =
    path === href || (href !== "/account" && path?.startsWith(href + "/"))
  return (
    <LocalizedClientLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={clx(
        "flex items-center py-4 text-meta uppercase tracking-caps transition-colors",
        active ? "text-gold-deep" : "text-ink-soft hover:text-gold-deep"
      )}
      data-testid={dataTestId}
    >
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav
