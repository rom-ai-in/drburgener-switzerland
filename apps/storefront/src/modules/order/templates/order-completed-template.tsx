import { Heading } from "@modules/common/components/ui"
import { cookies as nextCookies } from "next/headers"

import CartTotals from "@modules/common/components/cart-totals"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { getServerT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()
  const t = await getServerT()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return (
    <div className="py-6 min-h-[calc(100vh-64px)]">
      <div className="content-container flex flex-col justify-center items-center gap-y-10 max-w-4xl h-full w-full">
        {isOnboarding && <OnboardingCta orderId={order.id} />}
        <div
          className="flex flex-col gap-4 max-w-4xl h-full bg-ivory-paper w-full py-10"
          data-testid="order-complete-container"
        >
          <div className="mb-2">
            <span className="text-[0.7rem] font-medium uppercase tracking-[0.28em] text-gold-deep">
              {t("order.confirmed.eyebrow")}
            </span>
            <Heading
              level="h1"
              className="mt-3 flex flex-col gap-y-2 font-display text-4xl font-light text-ink"
            >
              <span>{t("order.confirmed.thanks")}</span>
              <span className="text-2xl font-light text-ink-soft">
                {t("order.confirmed.placed")}
              </span>
            </Heading>
          </div>
          <OrderDetails order={order} />
          <Heading
            level="h2"
            className="font-display text-2xl font-light text-ink"
          >
            {t("cart.summary")}
          </Heading>
          <Items order={order} />
          <CartTotals totals={order} />
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
