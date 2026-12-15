"use client"

import {
  placeOrder,
  prepareExpressPayment,
  restoreExpressShippingAddress,
  setExpressShippingRate,
  updateExpressShippingAddress,
  type ExpressQuote,
} from "@lib/data/cart"
import { useLocale, useT } from "@lib/i18n"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import { shippingOptionTitle } from "@lib/util/shipping-title"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import {
  Elements,
  ExpressCheckoutElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js"
import type {
  ShippingRate,
  StripeExpressCheckoutElementClickEvent,
  StripeExpressCheckoutElementConfirmEvent,
  StripeExpressCheckoutElementReadyEvent,
  StripeExpressCheckoutElementShippingAddressChangeEvent,
  StripeExpressCheckoutElementShippingRateChangeEvent,
} from "@stripe/stripe-js"
import { useParams } from "next/navigation"
import { useMemo, useRef, useState } from "react"
import ErrorMessage from "../error-message"
import {
  getStripePromise,
  STRIPE_PUBLISHABLE_KEY,
  stripeAppearance,
  stripeFonts,
  toStripeAmount,
  toStripeLocale,
} from "../payment-wrapper/stripe-client"

type ExpressCheckoutProps = {
  cart: HttpTypes.StoreCart
  providerId: string
  shippingOptions: HttpTypes.StoreCartShippingOption[]
}

/**
 * Paiement express (Apple Pay / Google Pay / PayPal — Stripe Express
 * Checkout Element) en tête du checkout, au-dessus du formulaire d'adresse.
 * Elements en mode « différé » (montant du panier, sans PaymentIntent) ;
 * la session Medusa n'est créée qu'à la confirmation dans la feuille.
 *
 * Fail closed : sans clé publique, clé invalide, ou aucun portefeuille
 * disponible sur l'appareil → rien n'est affiché (pas de séparateur « ou »).
 */
const ExpressCheckout = (props: ExpressCheckoutProps) => {
  const locale = useLocale()
  const [failed, setFailed] = useState(false)
  const currency = props.cart.currency_code
  const amount = toStripeAmount(props.cart.total, currency)

  const stripePromise = useMemo(
    () => (STRIPE_PUBLISHABLE_KEY ? getStripePromise(STRIPE_PUBLISHABLE_KEY) : null),
    []
  )

  if (!stripePromise || failed || amount <= 0) return null

  return (
    <Elements
      stripe={stripePromise}
      options={{
        mode: "payment",
        amount,
        currency: currency.toLowerCase(),
        appearance: stripeAppearance,
        fonts: stripeFonts,
        locale: toStripeLocale(locale),
      }}
    >
      <ExpressCheckoutInner {...props} onFail={() => setFailed(true)} />
    </Elements>
  )
}

const ExpressCheckoutInner = ({
  cart,
  providerId,
  shippingOptions,
  onFail,
}: ExpressCheckoutProps & { onFail: () => void }) => {
  const t = useT()
  const stripe = useStripe()
  const elements = useElements()
  const { countryCode } = useParams()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  // adresse saisie avant l'ouverture de la feuille (restaurée si annulation)
  const snapshot = useRef<HttpTypes.StoreCartAddress | null>(null)
  const currency = cart.currency_code

  const toRates = (quote: ExpressQuote): ShippingRate[] => {
    const rates = quote.rates.map((r) => ({
      id: r.id,
      amount: r.amount,
      displayName: shippingOptionTitle(t, { name: r.name, type: { code: r.code } }),
    }))
    // la 1re option = option sélectionnée dans la feuille
    return rates.sort((a, b) =>
      a.id === quote.selectedRateId ? -1 : b.id === quote.selectedRateId ? 1 : 0
    )
  }

  const initialRates: ShippingRate[] = shippingOptions
    .filter(
      (o) =>
        (o as unknown as { service_zone?: { fulfillment_set?: { type?: string } } })
          .service_zone?.fulfillment_set?.type !== "pickup"
    )
    .map((o) => ({
      id: o.id,
      amount: toStripeAmount(o.amount, currency),
      displayName: shippingOptionTitle(t, o),
    }))

  const onReady = (e: StripeExpressCheckoutElementReadyEvent) => {
    const available = Object.values(e.availablePaymentMethods ?? {}).some(Boolean)
    if (available) setReady(true)
    else onFail()
  }

  const onClick = (e: StripeExpressCheckoutElementClickEvent) => {
    setError(null)
    snapshot.current = cart.shipping_address ?? null
    e.resolve({
      emailRequired: true,
      phoneNumberRequired: true,
      billingAddressRequired: true,
      shippingAddressRequired: true,
      allowedShippingCountries: (cart.region?.countries ?? [])
        .map((c) => (c.iso_2 ?? "").toUpperCase())
        .filter(Boolean),
      shippingRates: initialRates.length ? initialRates : undefined,
    })
  }

  const onShippingAddressChange = async (
    e: StripeExpressCheckoutElementShippingAddressChangeEvent
  ) => {
    const quote = await updateExpressShippingAddress(e.address)
    if (!quote.ok || !quote.rates.length) return e.reject()
    elements?.update({ amount: quote.total })
    e.resolve({ shippingRates: toRates(quote) })
  }

  const onShippingRateChange = async (
    e: StripeExpressCheckoutElementShippingRateChangeEvent
  ) => {
    const quote = await setExpressShippingRate(e.shippingRate.id)
    if (!quote.ok) return e.reject()
    elements?.update({ amount: quote.total })
    e.resolve()
  }

  const onCancel = () => {
    void restoreExpressShippingAddress(snapshot.current)
  }

  const onConfirm = async (e: StripeExpressCheckoutElementConfirmEvent) => {
    if (!stripe || !elements) return
    setBusy(true)
    setError(null)

    const { error: submitError } = await elements.submit()
    if (submitError) {
      setError(getPaymentErrorMessage(submitError))
      setBusy(false)
      return
    }

    const prepared = await prepareExpressPayment({
      email: e.billingDetails?.email,
      name: e.billingDetails?.name,
      phone: e.billingDetails?.phone,
      billingAddress: e.billingDetails?.address,
      shippingName: e.shippingAddress?.name,
      shippingAddress: e.shippingAddress?.address,
      shippingRateId: e.shippingRate?.id,
      providerId,
    })

    if (!prepared.ok) {
      e.paymentFailed({ reason: "fail" })
      setError(t("checkout.express.error"))
      setBusy(false)
      return
    }

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret: prepared.clientSecret,
      confirmParams: {
        return_url: `${window.location.origin}/api/payment-return?cart_id=${prepared.cartId}&country_code=${countryCode}`,
      },
      redirect: "if_required",
    })

    const status = confirmError?.payment_intent?.status ?? paymentIntent?.status
    if (status === "requires_capture" || status === "succeeded") {
      await placeOrder().catch((err) => {
        setError(err instanceof Error ? err.message : String(err))
        setBusy(false)
      })
      return
    }

    setError(
      confirmError ? getPaymentErrorMessage(confirmError) : t("checkout.express.error")
    )
    setBusy(false)
  }

  const [termsBefore, termsAfter = ""] = t("checkout.express.terms").split("{link}")

  return (
    <section
      // `peer` + data-ready : l'étape Adresse ne trace pas un second filet
      // sous le séparateur « ou ».
      className={clx(
        "peer",
        ready ? "block" : "pointer-events-none h-0 overflow-hidden opacity-0"
      )}
      data-ready={ready}
      aria-hidden={!ready || undefined}
      aria-labelledby="express-checkout-title"
      aria-busy={busy || undefined}
      data-testid="express-checkout"
    >
      <h2 id="express-checkout-title" className="t-eyebrow">
        {t("checkout.express.title")}
      </h2>
      <div className="mt-5">
        <ExpressCheckoutElement
          options={{
            buttonHeight: 48,
            buttonTheme: { applePay: "black", googlePay: "black", paypal: "black" },
            buttonType: { applePay: "plain", googlePay: "plain", paypal: "paypal" },
            layout: { maxColumns: 1, maxRows: 4, overflow: "never" },
          }}
          onReady={onReady}
          onLoadError={onFail}
          onClick={onClick}
          onShippingAddressChange={onShippingAddressChange}
          onShippingRateChange={onShippingRateChange}
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      </div>
      <p className="mt-4 t-meta">
        {termsBefore}
        <LocalizedClientLink
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink underline decoration-1 underline-offset-4 transition-colors duration-200 hover:text-gold-deep"
        >
          {t("checkout.extra.termsLink")}
        </LocalizedClientLink>
        {termsAfter}
      </p>
      <ErrorMessage error={error} data-testid="express-checkout-error" />
      <div className="mt-8 flex items-center gap-x-4" aria-hidden>
        <span className="h-px flex-1 bg-hairline" />
        <span className="text-2xs font-medium uppercase tracking-caps text-ink-muted">
          {t("checkout.express.or")}
        </span>
        <span className="h-px flex-1 bg-hairline" />
      </div>
    </section>
  )
}

export default ExpressCheckout
