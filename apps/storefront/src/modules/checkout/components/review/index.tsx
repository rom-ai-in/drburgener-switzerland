"use client"

import { Heading, clx } from "@modules/common/components/ui"

import PaymentButton from "../payment-button"
import CheckoutExtrasFields, {
  CHECKOUT_EXTRAS_BLOCKED_REASON_ID,
  useCheckoutExtras,
} from "../checkout-extras"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { useT } from "@lib/i18n"
import {
  filterSampleOptions,
  readGift,
  readSamples,
  type SampleOption,
} from "@lib/samples"
import SamplesChooser from "@modules/cart/components/samples-chooser"
import GiftOptionField from "@modules/cart/components/gift-option"
import AdvisorContact from "@modules/common/components/advisor-contact"

const Review = ({
  cart,
  sampleOptions = [],
}: {
  cart: HttpTypes.StoreCart
  sampleOptions?: SampleOption[]
}) => {
  const t = useT()
  const searchParams = useSearchParams()
  const extras = useCheckoutExtras(cart)

  const step = searchParams.get("step")
  const isOpen = step ? step === "review" : true
  const metadata = (cart.metadata ?? null) as Record<string, unknown> | null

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
      {isOpen && (cart.items?.length ?? 0) > 0 && (
        <div className="mb-8 flex flex-col" data-testid="review-extras">
          <SamplesChooser
            options={filterSampleOptions(
              sampleOptions,
              (cart.items ?? []).map((i) => i.product_handle),
              readSamples(metadata)
            )}
            selected={readSamples(metadata)}
            defaultOpen={false}
          />
          <GiftOptionField gift={readGift(metadata)} />
        </div>
      )}
      {isOpen && <CheckoutExtrasFields state={extras} />}
      {isOpen && previousStepsCompleted && (
        <>
          {/* mention légale remplacée par la case CGV obligatoire (checkout-extras) */}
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
      {isOpen && (
        <AdvisorContact variant="compact" className="mt-6 small:hidden" />
      )}
    </div>
  )
}

export default Review
