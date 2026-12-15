"use client"

import { useState } from "react"

import { acceptTransferRequest, declineTransferRequest } from "@lib/data/orders"
import { useT } from "@lib/i18n"
import { Button } from "@modules/common/components/ui"

type TransferStatus = "pending" | "success" | "error"

const TransferActions = ({ id, token }: { id: string; token: string }) => {
  const t = useT()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [status, setStatus] = useState<{
    accept: TransferStatus | null
    decline: TransferStatus | null
  } | null>({
    accept: null,
    decline: null,
  })

  const acceptTransfer = async () => {
    setStatus({ accept: "pending", decline: null })
    setErrorMessage(null)

    const { success, error } = await acceptTransferRequest(id, token)

    if (error) setErrorMessage(error)
    setStatus({ accept: success ? "success" : "error", decline: null })
  }

  const declineTransfer = async () => {
    setStatus({ accept: null, decline: "pending" })
    setErrorMessage(null)

    const { success, error } = await declineTransferRequest(id, token)

    if (error) setErrorMessage(error)
    setStatus({ accept: null, decline: success ? "success" : "error" })
  }

  const busy = status?.accept === "pending" || status?.decline === "pending"

  return (
    <div className="flex flex-col gap-y-4">
      {status?.accept === "success" && (
        <p role="status" className="bg-success-bg px-4 py-3 text-meta text-success">
          {t("transfer.accepted")}
        </p>
      )}
      {status?.decline === "success" && (
        <p role="status" className="bg-success-bg px-4 py-3 text-meta text-success">
          {t("transfer.declined")}
        </p>
      )}
      {status?.accept !== "success" && status?.decline !== "success" && (
        <div className="flex flex-col gap-3 xsmall:flex-row">
          <Button
            size="large"
            onClick={acceptTransfer}
            isLoading={status?.accept === "pending"}
            disabled={busy}
          >
            {t("transfer.accept")}
          </Button>
          <Button
            size="large"
            variant="secondary"
            onClick={declineTransfer}
            isLoading={status?.decline === "pending"}
            disabled={busy}
          >
            {t("transfer.decline")}
          </Button>
        </div>
      )}
      {(status?.accept === "error" || status?.decline === "error") && (
        <div role="alert" className="flex flex-col gap-y-1 bg-danger-bg px-4 py-3">
          <p className="text-meta text-danger">
            {status?.accept === "error"
              ? t("transfer.acceptError")
              : t("transfer.declineError")}
          </p>
          {errorMessage && (
            <p className="break-words text-meta text-ink-soft">
              {t("transfer.errorDetail", { error: errorMessage })}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default TransferActions
