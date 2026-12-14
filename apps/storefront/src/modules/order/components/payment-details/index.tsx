"use client"

import { Container, Heading, Text } from "@modules/common/components/ui"

import { getPaymentInfo, isManual, isStripeLike } from "@lib/constants"
import Divider from "@modules/common/components/divider"
import { convertToLocale } from "@lib/util/money"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const t = useT()
  const payment = order.payment_collections?.[0]?.payments?.[0]

  return (
    <div>
      <Heading
        level="h2"
        className="font-display text-2xl font-light text-ink my-6"
      >
        {t("order.payment")}
      </Heading>
      <div>
        {payment && (
          <div className="flex flex-col items-start gap-x-1 gap-y-6 w-full small:flex-row">
            <div className="flex flex-col w-full small:w-1/3">
              <Text className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
                {t("order.paymentMethod")}
              </Text>
              <Text
                className="text-sm text-ink-soft"
                data-testid="payment-method"
              >
                {isManual(payment.provider_id) ? t("checkout.paymentManual") : getPaymentInfo(payment.provider_id)?.title ||
                  payment.provider_id}
              </Text>
            </div>
            <div className="flex flex-col w-full small:w-2/3">
              <Text className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
                {t("order.paymentDetails")}
              </Text>
              <div className="flex gap-2 text-sm text-ink-soft items-center">
                <Container className="flex items-center h-7 w-fit p-2 bg-ivory-deep">
                  {getPaymentInfo(payment.provider_id)?.icon}
                </Container>
                <Text data-testid="payment-amount">
                  {isStripeLike(payment.provider_id) &&
                  payment.data?.card_last4
                    ? `**** **** **** ${payment.data.card_last4}`
                    : t("order.paidAt", {
                        amount: convertToLocale({
                          amount: payment.amount,
                          currency_code: order.currency_code,
                        }),
                        date: new Date(
                          payment.created_at ?? ""
                        ).toLocaleString(),
                      })}
                </Text>
              </div>
            </div>
          </div>
        )}
      </div>

      <Divider className="mt-8" />
    </div>
  )
}

export default PaymentDetails
