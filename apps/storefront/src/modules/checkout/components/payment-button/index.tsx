"use client"

import { isAdyen, isManual, isStripeLike } from "@lib/constants"
import { placeOrder } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useParams } from "next/navigation"
import React, { useContext, useState } from "react"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"
import ErrorMessage from "../error-message"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import AdyenPaymentButton from "./adyen-payment-button"
import { useT } from "@lib/i18n"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
  /** Champs obligatoires du checkout (CGV, « comment nous avez-vous connus ») non remplis */
  blocked?: boolean
  /** id de l'élément qui explique visiblement pourquoi le bouton est désactivé */
  blockedReasonId?: string
  /** Enregistre les champs complémentaires ; false = ne pas passer commande */
  onBeforePlaceOrder?: () => Promise<boolean>
}

type GuardProps = Pick<
  PaymentButtonProps,
  "blocked" | "blockedReasonId" | "onBeforePlaceOrder"
>

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
  blocked = false,
  blockedReasonId,
  onBeforePlaceOrder,
}) => {
  const t = useT()
  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const guard: GuardProps = { blocked, blockedReasonId, onBeforePlaceOrder }
  const stripeReady = useContext(StripeContext)

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripeLike(paymentSession?.provider_id) && !stripeReady:
      // Session Stripe sans Elements (clé publique absente / invalide) :
      // jamais useStripe() hors <Elements> — bouton inactif, pas de crash.
      return <Button disabled>{t("checkout.selectPayment")}</Button>
    case isStripeLike(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
          {...guard}
        />
      )
    case isAdyen(paymentSession?.provider_id):
      return (
        <AdyenPaymentButton
          notReady={notReady || blocked}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isManual(paymentSession?.provider_id) ||
      !!paymentSession?.provider_id?.startsWith("pp_bank-transfer"):
      return (
        <ManualTestPaymentButton
          notReady={notReady}
          data-testid={dataTestId}
          {...guard}
        />
      )
    default:
      return <Button disabled>{t("checkout.selectPayment")}</Button>
  }
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
  blocked = false,
  blockedReasonId,
  onBeforePlaceOrder,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
} & GuardProps) => {
  const t = useT()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const stripe = useStripe()
  const elements = useElements()
  const { countryCode } = useParams()

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    if (!stripe || !elements || !cart || blocked) {
      return
    }

    setSubmitting(true)

    if (onBeforePlaceOrder && !(await onBeforePlaceOrder())) {
      setSubmitting(false)
      return
    }

    await stripe
      .confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/api/payment-return?cart_id=${cart.id}&country_code=${countryCode}`,
          payment_method_data: {
            billing_details: {
              name:
                cart.billing_address?.first_name +
                " " +
                cart.billing_address?.last_name,
              address: {
                city: cart.billing_address?.city ?? undefined,
                country: cart.billing_address?.country_code ?? undefined,
                line1: cart.billing_address?.address_1 ?? undefined,
                line2: cart.billing_address?.address_2 ?? undefined,
                postal_code: cart.billing_address?.postal_code ?? undefined,
                state: cart.billing_address?.province ?? undefined,
              },
              email: cart.email,
              phone: cart.billing_address?.phone ?? undefined,
            },
          },
        },
        // Only leave the site when the selected method actually requires it, so
        // card payments still complete inline.
        redirect: "if_required",
      })
      .then(({ error, paymentIntent }) => {
        if (error) {
          const pi = error.payment_intent

          if (
            (pi && pi.status === "requires_capture") ||
            (pi && pi.status === "succeeded")
          ) {
            onPaymentCompleted()
            return
          }

          setErrorMessage(getPaymentErrorMessage(error))
          setSubmitting(false)
          return
        }

        if (
          paymentIntent.status === "requires_capture" ||
          paymentIntent.status === "succeeded"
        ) {
          onPaymentCompleted()
          return
        }

        setSubmitting(false)
      })
      .catch((error) => {
        setErrorMessage(getPaymentErrorMessage(error))
        setSubmitting(false)
      })
  }

  return (
    <>
      <Button
        disabled={disabled || notReady || blocked}
        aria-disabled={disabled || notReady || blocked}
        aria-describedby={blocked ? blockedReasonId : undefined}
        onClick={handlePayment}
        size="large"
        isLoading={submitting}
        data-testid={dataTestId}
      >
        {t("checkout.placeOrder")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const ManualTestPaymentButton = ({
  notReady,
  blocked = false,
  blockedReasonId,
  onBeforePlaceOrder,
}: { notReady: boolean; "data-testid"?: string } & GuardProps) => {
  const t = useT()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const handlePayment = async () => {
    if (blocked) return

    setSubmitting(true)

    if (onBeforePlaceOrder && !(await onBeforePlaceOrder())) {
      setSubmitting(false)
      return
    }

    onPaymentCompleted()
  }

  return (
    <>
      <Button
        disabled={notReady || blocked}
        aria-disabled={notReady || blocked}
        aria-describedby={blocked ? blockedReasonId : undefined}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid="submit-order-button"
      >
        {t("checkout.placeOrder")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
