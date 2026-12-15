import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"
import { Metadata } from "next"
import { buttonVariants } from "@modules/common/components/ui"

export const metadata: Metadata = {
  title: "Checkout",
}

export default async function Checkout() {
  const t = await getServerT()
  const cart = await retrieveCart()

  if (!cart) {
    return (
      <div className="content-container flex flex-col items-center py-24 text-center small:py-32">
        <h1 className="t-page-title">
          {t("checkout.emptyCart")}
        </h1>
        <p className="mt-5 max-w-md t-body">
          {t("checkout.emptyCartBody")}
        </p>
        <LocalizedClientLink
          href="/store"
          className={buttonVariants({ className: "mt-8" })}
        >
          {t("checkout.emptyCartCta")}
        </LocalizedClientLink>
      </div>
    )
  }

  const customer = await retrieveCustomer()

  return (
    <div className="content-container grid grid-cols-1 gap-x-16 py-12 small:grid-cols-[minmax(0,1fr)_400px] small:py-16">
      <h1 className="sr-only">{t("common.checkout")}</h1>
      <PaymentWrapper cart={cart}>
        <CheckoutForm cart={cart} customer={customer} />
      </PaymentWrapper>
      <CheckoutSummary cart={cart} />
    </div>
  )
}
