import { resolveLocale, serverT } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = async ({ customer, orders }: OverviewProps) => {
  const locale = await resolveLocale()
  const t = serverT(locale)
  const formatDate = (date: string | Date) =>
    new Date(date).toLocaleDateString(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
    })

  return (
    <div data-testid="overview-page-wrapper">
      {/* Accueil — sur mobile, la navigation compte affiche déjà le bonjour */}
      <header className="mb-10 hidden flex-col gap-y-3 small:flex">
        <span className="t-eyebrow">{t("account.overview.eyebrow")}</span>
        <h1
          className="t-section-title"
          data-testid="welcome-message"
          data-value={customer?.first_name}
        >
          {t("account.hello", { name: customer?.first_name ?? "" })}
        </h1>
        <p className="t-body">
          {t("account.overview.signedInAs")}{" "}
          <span
            className="break-all text-ink"
            data-testid="customer-email"
            data-value={customer?.email}
          >
            {customer?.email}
          </span>
        </p>
      </header>

      {/* Indicateurs */}
      <dl className="mb-12 grid grid-cols-2 gap-x-6 border-b border-hairline pb-7 small:flex small:border-t small:pt-7 small:gap-x-16">
        <div className="flex flex-col gap-y-2">
          <dt className="t-label">{t("account.profile")}</dt>
          <dd className="flex items-baseline gap-x-2">
            <span
              className="font-display text-3xl font-light leading-none text-ink"
              data-testid="customer-profile-completion"
              data-value={getProfileCompletion(customer)}
            >
              {getProfileCompletion(customer)}%
            </span>
            <span className="t-label">{t("account.overview.completed")}</span>
          </dd>
        </div>

        <div className="flex flex-col gap-y-2">
          <dt className="t-label">{t("account.addresses")}</dt>
          <dd className="flex items-baseline gap-x-2">
            <span
              className="font-display text-3xl font-light leading-none text-ink"
              data-testid="addresses-count"
              data-value={customer?.addresses?.length || 0}
            >
              {customer?.addresses?.length || 0}
            </span>
            <span className="t-label">{t("account.overview.saved")}</span>
          </dd>
        </div>
      </dl>

      {/* Commandes récentes */}
      <section className="flex flex-col gap-y-5">
        <div className="flex items-baseline justify-between gap-x-4">
          <h2 className="t-eyebrow">{t("account.overview.recentOrders")}</h2>
          <LocalizedClientLink
            href="/account/orders"
            className="inline-flex min-h-11 items-center text-2xs font-medium uppercase tracking-caps text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
          >
            {t("common.viewAll")}
          </LocalizedClientLink>
        </div>
        <ul className="flex flex-col border-t border-hairline" data-testid="orders-wrapper">
          {orders && orders.length > 0 ? (
            orders.slice(0, 5).map((order) => {
              return (
                <li
                  key={order.id}
                  data-testid="order-wrapper"
                  data-value={order.id}
                  className="border-b border-hairline"
                >
                  <LocalizedClientLink
                    href={`/account/orders/details/${order.id}`}
                    className="flex items-center justify-between gap-x-4 py-4 transition-colors hover:bg-ivory-deep/40"
                  >
                    <div className="grid min-w-0 flex-1 grid-cols-3 gap-x-4">
                      <div className="flex min-w-0 flex-col gap-y-1">
                        <span className="t-label">{t("account.orders.date")}</span>
                        <span
                          className="truncate text-sm text-ink"
                          data-testid="order-created-date"
                        >
                          {formatDate(order.created_at)}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-col gap-y-1">
                        <span className="t-label">
                          {t("account.orders.orderNumber")}
                        </span>
                        <span
                          className="truncate text-sm text-ink"
                          data-testid="order-id"
                          data-value={order.display_id}
                        >
                          {t("account.orderNo")}&nbsp;
                          {String(order.display_id).padStart(3, "0")}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-col gap-y-1">
                        <span className="t-label">{t("account.orders.total")}</span>
                        <span
                          className="truncate text-sm text-ink"
                          data-testid="order-amount"
                        >
                          {convertToLocale({
                            amount: order.total,
                            currency_code: order.currency_code,
                          })}
                        </span>
                      </div>
                    </div>
                    <span
                      className="flex h-11 w-6 shrink-0 items-center justify-end text-gold-deep"
                      data-testid="open-order-button"
                    >
                      <span className="sr-only">
                        {t("account.overview.goToOrder", {
                          id: order.display_id ?? "",
                        })}
                      </span>
                      <ChevronDown className="-rotate-90 rtl:rotate-90" />
                    </span>
                  </LocalizedClientLink>
                </li>
              )
            })
          ) : (
            <li
              className="t-body border-b border-hairline py-6"
              data-testid="no-orders-message"
            >
              {t("account.overview.noRecent")}
            </li>
          )}
        </ul>
      </section>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
