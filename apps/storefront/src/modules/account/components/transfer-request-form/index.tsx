"use client"

import { XMark } from "@medusajs/icons"
import { useActionState, useEffect, useState } from "react"

import { createTransferRequest } from "@lib/data/orders"
import { useT } from "@lib/i18n"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"

export default function TransferRequestForm() {
  const t = useT()
  const [showSuccess, setShowSuccess] = useState(false)

  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  useEffect(() => {
    if (state.success && state.order) {
      setShowSuccess(true)
    }
  }, [state.success, state.order])

  return (
    <div className="flex w-full flex-col gap-y-6">
      <div className="grid w-full grid-cols-1 items-end gap-x-10 gap-y-6 small:grid-cols-2">
        <div className="flex flex-col gap-y-2">
          <h2 className="t-item-title">{t("account.transfer.title")}</h2>
          <p className="t-body">{t("account.transfer.copy")}</p>
        </div>
        <form action={formAction} className="flex flex-col gap-y-5">
          <Input
            label={t("account.transfer.orderId")}
            name="order_id"
            required
            data-testid="transfer-order-id-input"
          />
          <SubmitButton variant="secondary" size="small" className="self-end">
            {t("account.transfer.submit")}
          </SubmitButton>
        </form>
      </div>
      {!state.success && state.error && (
        <p role="alert" className="bg-danger-bg px-4 py-3 text-meta text-danger">
          {state.error}
        </p>
      )}
      {showSuccess && (
        <div
          role="status"
          className="flex w-full items-start justify-between gap-x-4 bg-success-bg px-4 py-3"
        >
          <div className="flex flex-col gap-y-1">
            <p className="text-meta font-medium text-success">
              {t("account.transfer.requested", { id: state.order?.id ?? "" })}
            </p>
            <p className="text-meta text-ink-soft">
              {t("account.transfer.emailSent", { email: state.order?.email ?? "" })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSuccess(false)}
            aria-label={t("common.close")}
            className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center text-ink-muted transition-colors hover:text-ink"
          >
            <XMark />
          </button>
        </div>
      )}
    </div>
  )
}
