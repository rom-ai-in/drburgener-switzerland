"use client"

import { Heading, Text, clx } from "@modules/common/components/ui"

import PaymentButton from "../payment-button"
import CheckoutExtrasFields, {
  CHECKOUT_EXTRAS_BLOCKED_REASON_ID,
  useCheckoutExtras,
} from "../checkout-extras"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { useT } from "@lib/i18n"

const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const t = useT()
  const searchParams = useSearchParams()
  const extras = useCheckoutExtras(cart)

  const step = searchParams.get("step")
  const isOpen = step ? step === "review" : true

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && cart?.total === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="border-t border-hairline pt-8">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "t-block-title flex flex-row items-baseline gap-x-2",
            {
              "opacity-50 pointer-events-none select-none": !isOpen,
            }
          )}
        >
          {t("checkout.review")}
        </Heading>
      </div>
      {isOpen && <CheckoutExtrasFields state={extras} />}
      {isOpen && previousStepsCompleted && (
        <>
          <div className="mb-6 w-full">
            <div className="w-full">
              <Text className="t-label mb-2">
                {t("checkout.legalNotice")}
              </Text>
            </div>
          </div>
          {!extras.isValid && (
            <p
              id={CHECKOUT_EXTRAS_BLOCKED_REASON_ID}
              role="status"
              aria-live="polite"
              className="t-meta mb-4 text-ink-soft"
              data-testid="place-order-blocked-reason"
            >
              {extras.errors.heardAbout && extras.errors.terms
                ? t("checkout.extra.blockedBoth")
                : extras.errors.heardAbout
                  ? t("checkout.extra.blockedHeardAbout")
                  : t("checkout.extra.blockedTerms")}
            </p>
          )}
          <PaymentButton
            cart={cart}
            data-testid="submit-order-button"
            blocked={!extras.isValid}
            blockedReasonId={
              extras.isValid ? undefined : CHECKOUT_EXTRAS_BLOCKED_REASON_ID
            }
            onBeforePlaceOrder={extras.flush}
          />
        </>
      )}
    </div>
  )
}

export default Review
