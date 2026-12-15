"use client"

import { getPaymentInfo, isStripeLike } from "@lib/constants"
import { paymentTitle } from "@lib/util/payment-title"
import { convertToLocale } from "@lib/util/money"
import { useLocale, useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const t = useT()
  const locale = useLocale()
  const payment = order.payment_collections?.[0]?.payments?.[0]

  return (
    <section className="border-t border-hairline pt-8">
      <h2 className="t-block-title">{t("order.payment")}</h2>
      {payment && (
        <div className="mt-6 grid grid-cols-1 gap-6 xsmall:grid-cols-2 small:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-y-1">
            <p className="t-label mb-1">{t("order.paymentMethod")}</p>
            <p className="text-sm text-ink-soft" data-testid="payment-method">
              {paymentTitle(t, payment.provider_id)}
            </p>
            {payment.provider_id?.startsWith("pp_bank-transfer") &&
              (payment.data as { reference?: string } | undefined)?.reference && (
                <p className="mt-3 text-sm text-ink" data-testid="payment-reference">
                  <span className="t-label mr-2">{t("checkout.pay.reference")}</span>
                  {(payment.data as { reference?: string }).reference}
                </p>
              )}
            {payment.provider_id?.startsWith("pp_bank-transfer") && (
              <p className="t-meta mt-2 max-w-md">{t("checkout.pay.bankTransferNote")}</p>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-y-1 small:col-span-2">
            <p className="t-label mb-1">{t("order.paymentDetails")}</p>
            <div className="flex items-center gap-3 text-sm text-ink-soft">
              {getPaymentInfo(payment.provider_id)?.icon && (
                <span className="flex h-8 w-11 shrink-0 items-center justify-center border border-hairline bg-ivory-paper">
                  {getPaymentInfo(payment.provider_id)?.icon}
                </span>
              )}
              <p data-testid="payment-amount">
                {isStripeLike(payment.provider_id) && payment.data?.card_last4
                  ? `•••• •••• •••• ${payment.data.card_last4}`
                  : payment.provider_id?.startsWith("pp_bank-transfer") &&
                    !payment.captured_at
                  ? t("checkout.pay.awaiting", {
                      amount: convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      }),
                    })
                  : payment.provider_id === "pp_system_default" &&
                    !payment.captured_at
                  ? t("checkout.pay.invoiceDue", {
                      amount: convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      }),
                    })
                  : t("order.paidAt", {
                      amount: convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      }),
                      date: new Date(payment.created_at ?? "").toLocaleDateString(
                        locale,
                        { day: "numeric", month: "long", year: "numeric" }
                      ),
                    })}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default PaymentDetails
