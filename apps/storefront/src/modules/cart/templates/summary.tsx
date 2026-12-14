"use client"

import { Button, Heading } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const t = useT()
  const step = getCheckoutStep(cart)

  const reassurances = [
    t("announcement.delivery"),
    t("cart.secure"),
    t("pdp.trust.samples"),
    t("cart.consult"),
  ]

  return (
    <div className="flex flex-col gap-y-4">
      <Heading level="h2" className="text-[2rem] leading-[2.75rem]">
        {t("cart.summary")}
      </Heading>
      <DiscountCode cart={cart} />
      <Divider />
      <CartTotals totals={cart} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
      >
        <Button className="w-full h-11 text-[0.8rem] uppercase tracking-[0.14em]">
          {t("common.checkout")}
        </Button>
      </LocalizedClientLink>
      <ul className="mt-2 flex flex-col gap-y-3 border-t border-hairline pt-6">
        {reassurances.map((line) => (
          <li
            key={line}
            className="flex items-start gap-x-3 text-[0.8rem] leading-snug text-ink-soft"
          >
            <span
              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold"
              aria-hidden
            />
            {line}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Summary
