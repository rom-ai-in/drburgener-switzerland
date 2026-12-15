"use client"

import { Stripe, StripeElementsOptions } from "@stripe/stripe-js"
import { Elements } from "@stripe/react-stripe-js"
import { useLocale } from "@lib/i18n"
import { createContext } from "react"
import { stripeAppearance, stripeFonts, toStripeLocale } from "./stripe-client"

type StripeWrapperProps = {
  clientSecret: string
  stripePromise: Promise<Stripe | null>
  children: React.ReactNode
}

/** true = arbre rendu dans un <Elements> Stripe (useStripe/useElements sûrs). */
export const StripeContext = createContext(false)

const StripeWrapper: React.FC<StripeWrapperProps> = ({
  clientSecret,
  stripePromise,
  children,
}) => {
  const locale = useLocale()
  const options: StripeElementsOptions = {
    clientSecret,
    appearance: stripeAppearance,
    fonts: stripeFonts,
    locale: toStripeLocale(locale),
  }

  return (
    <StripeContext.Provider value={true}>
      <Elements options={options} stripe={stripePromise}>
        {children}
      </Elements>
    </StripeContext.Provider>
  )
}

export default StripeWrapper
