"use client"

import React from "react"
import StripeWrapper from "./stripe-wrapper"
import { HttpTypes } from "@medusajs/types"
import {
  getMedusaPaymentsAccount,
  isMedusaPayments,
  isStripeLike,
} from "@lib/constants"
import { getStripePromise, STRIPE_PUBLISHABLE_KEY } from "./stripe-client"

type PaymentWrapperProps = {
  cart: HttpTypes.StoreCart
  children: React.ReactNode
}

const medusaPaymentsKey =
  process.env.NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY

/**
 * Enveloppe Stripe Elements (Payment Element) dès qu'une session Stripe est
 * en attente. Sans clé publique ou sans client_secret : AUCUNE exception —
 * les enfants sont rendus sans Elements (StripeContext = false) et les
 * composants Stripe restent inactifs ; les autres moyens de paiement
 * fonctionnent normalement.
 */
const PaymentWrapper: React.FC<PaymentWrapperProps> = ({ cart, children }) => {
  const paymentSession = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )

  if (paymentSession && isStripeLike(paymentSession.provider_id)) {
    // Medusa Payments creates the payment on the account's Stripe connected account,
    // so Stripe.js needs to be initialized for that account.
    const key = isMedusaPayments(paymentSession.provider_id)
      ? medusaPaymentsKey
      : STRIPE_PUBLISHABLE_KEY
    const clientSecret = paymentSession.data?.client_secret as
      | string
      | undefined

    if (key && clientSecret) {
      return (
        <StripeWrapper
          clientSecret={clientSecret}
          stripePromise={getStripePromise(
            key,
            getMedusaPaymentsAccount(paymentSession)
          )}
        >
          {children}
        </StripeWrapper>
      )
    }
  }

  return <div>{children}</div>
}

export default PaymentWrapper
