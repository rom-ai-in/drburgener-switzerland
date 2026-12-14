import ChevronDown from "@modules/common/icons/chevron-down"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  return (
    <div data-testid="overview-page-wrapper">
      <div className="hidden small:block">
        {/* Greeting */}
        <div className="mb-10">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
            Welcome
          </span>
          <h1
            className="mt-3 font-display text-4xl font-light text-ink"
            data-testid="welcome-message"
            data-value={customer?.first_name}
          >
            Hello {customer?.first_name}
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Signed in as{" "}
            <span
              className="text-ink"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </p>
        </div>

        {/* Stats */}
        <div className="mb-12 flex items-start gap-x-16 border-t border-hairline pt-8">
          <div className="flex flex-col gap-y-2">
            <span className="text-[0.7rem] uppercase tracking-[0.2em] text-ink-muted">
              Profile
            </span>
            <div className="flex items-end gap-x-2">
              <span
                className="font-display text-3xl font-light leading-none text-ink"
                data-testid="customer-profile-completion"
                data-value={getProfileCompletion(customer)}
              >
                {getProfileCompletion(customer)}%
              </span>
              <span className="pb-0.5 text-[0.7rem] uppercase tracking-[0.16em] text-ink-muted">
                Completed
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-y-2">
            <span className="text-[0.7rem] uppercase tracking-[0.2em] text-ink-muted">
              Addresses
            </span>
            <div className="flex items-end gap-x-2">
              <span
                className="font-display text-3xl font-light leading-none text-ink"
                data-testid="addresses-count"
                data-value={customer?.addresses?.length || 0}
              >
                {customer?.addresses?.length || 0}
              </span>
              <span className="pb-0.5 text-[0.7rem] uppercase tracking-[0.16em] text-ink-muted">
                Saved
              </span>
            </div>
          </div>
        </div>

        {/* Recent orders */}
        <div className="flex flex-col gap-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
              Recent orders
            </h2>
            <LocalizedClientLink
              href="/account/orders"
              className="text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
            >
              View all
            </LocalizedClientLink>
          </div>
          <ul className="flex flex-col" data-testid="orders-wrapper">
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
                      <div className="grid flex-1 grid-cols-3 gap-x-4 text-sm">
                        <div className="flex flex-col gap-y-1">
                          <span className="text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                            Date
                          </span>
                          <span
                            className="text-ink"
                            data-testid="order-created-date"
                          >
                            {new Date(order.created_at).toLocaleDateString(
                              "en-GB",
                              { day: "2-digit", month: "short", year: "numeric" }
                            )}
                          </span>
                        </div>
                        <div className="flex flex-col gap-y-1">
                          <span className="text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                            Order
                          </span>
                          <span
                            className="font-display text-base text-ink"
                            data-testid="order-id"
                            data-value={order.display_id}
                          >
                            No. {String(order.display_id).padStart(3, "0")}
                          </span>
                        </div>
                        <div className="flex flex-col gap-y-1">
                          <span className="text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted">
                            Total
                          </span>
                          <span className="text-ink" data-testid="order-amount">
                            {convertToLocale({
                              amount: order.total,
                              currency_code: order.currency_code,
                            })}
                          </span>
                        </div>
                      </div>
                      <span
                        className="flex items-center text-gold-deep"
                        data-testid="open-order-button"
                      >
                        <span className="sr-only">
                          Go to order #{order.display_id}
                        </span>
                        <ChevronDown className="-rotate-90" />
                      </span>
                    </LocalizedClientLink>
                  </li>
                )
              })
            ) : (
              <span
                className="py-4 text-sm text-ink-soft"
                data-testid="no-orders-message"
              >
                No recent orders
              </span>
            )}
          </ul>
        </div>
      </div>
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