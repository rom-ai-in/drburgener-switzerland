import { cookies as nextCookies } from "next/headers"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ExtrasSummary from "@modules/cart/components/extras-summary"
import { retrieveOrderExtras } from "@lib/data/cart"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import TrackView from "@lib/analytics/track-view"
import { cartPayload } from "@lib/analytics/line-items"
import { amount } from "@lib/analytics/track"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()
  const t = await getServerT()
  const extras = await retrieveOrderExtras(order.id)

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return (
    <div className="content-container" data-testid="order-complete-container">
      <TrackView
        event="purchase"
        payload={{
          ...cartPayload(order),
          transaction_id: String(order.display_id ?? order.id),
          tax: amount(order.tax_total),
          shipping: amount(order.shipping_total),
        }}
        dedupeKey={order.id}
      />
      {isOnboarding && (
        <div className="pt-8">
          <OnboardingCta orderId={order.id} />
        </div>
      )}
      <header className="page-header max-w-3xl">
        <p className="t-eyebrow">{t("order.confirmed.eyebrow")}</p>
        <h1 className="mt-4 t-page-title">{t("order.confirmed.thanks")}</h1>
        <p className="mt-4 font-display text-2xl font-light text-ink-soft">
          {t("order.confirmed.placed")}
        </p>
      </header>
      <div className="grid grid-cols-1 gap-y-12 pb-16 small:grid-cols-[minmax(0,1fr)_400px] small:gap-x-16 small:pb-24">
        <div className="flex min-w-0 flex-col gap-y-10">
          <OrderDetails order={order} />
          <ShippingDetails order={order} />
          <ExtrasSummary
            samples={extras.samples}
            gift={extras.gift}
            variant="section"
          />
          <PaymentDetails order={order} />
          <Help orderNumber={order.display_id} />
        </div>
        <aside>
          <div className="panel-quiet small:sticky small:top-32">
            <h2 className="t-block-title">{t("cart.summary")}</h2>
            <div className="mt-4">
              <Items order={order} />
            </div>
            <div className="border-t border-hairline pt-5">
              <CartTotals totals={order} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
