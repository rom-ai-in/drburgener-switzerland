import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Checkout",
}

export default async function Checkout() {
  const t = await getServerT()
  const cart = await retrieveCart()

  if (!cart) {
    return (
      <div className="content-container flex flex-col items-center py-24 text-center small:py-32">
        <h1 className="font-display text-3xl font-light text-ink small:text-4xl">
          {t("checkout.emptyCart")}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          {t("checkout.emptyCartBody")}
        </p>
        <LocalizedClientLink
          href="/store"
          className="mt-8 inline-flex h-12 items-center justify-center bg-noir px-10 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-gold-deep"
        >
          {t("checkout.emptyCartCta")}
        </LocalizedClientLink>
      </div>
    )
  }

  const customer = await retrieveCustomer()

  return (
    <div className="grid grid-cols-1 small:grid-cols-[1fr_380px] content-container gap-x-16 py-12 small:py-16">
      <PaymentWrapper cart={cart}>
        <CheckoutForm cart={cart} customer={customer} />
      </PaymentWrapper>
      <CheckoutSummary cart={cart} />
    </div>
  )
}
