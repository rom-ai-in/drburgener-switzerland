"use client"

import { buttonVariants } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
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

/** Récapitulatif panier — surface teintée unique, un seul filet (avant le total). */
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
    <div className="panel-quiet flex flex-col" data-testid="cart-summary">
      <h2 className="t-block-title">{t("cart.summary")}</h2>
      <div className="mt-6">
        <CartTotals totals={cart} />
      </div>
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
        className={buttonVariants({ size: "medium", className: "mt-8 w-full" })}
      >
        {t("common.checkout")}
      </LocalizedClientLink>
      <div className="mt-6">
        <DiscountCode cart={cart} />
      </div>
      <ul className="mt-6 flex flex-col gap-y-3 border-t border-hairline pt-6">
        {reassurances.map((line) => (
          <li
            key={line}
            className="flex items-start gap-x-3 text-meta leading-snug text-ink-soft"
          >
            <span
              className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-gold"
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
