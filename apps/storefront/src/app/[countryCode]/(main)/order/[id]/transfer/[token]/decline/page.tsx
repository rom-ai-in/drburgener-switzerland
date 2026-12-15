import { declineTransferRequest } from "@lib/data/orders"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"

export default async function TransferPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>
}) {
  const { id, token } = await params
  const t = await getServerT()

  const { success, error } = await declineTransferRequest(id, token)

  return (
    <div className="content-container section flex justify-center">
      <div className="flex w-full max-w-xl flex-col gap-y-6">
        <span className="t-eyebrow">{t("transfer.eyebrow")}</span>
        {success ? (
          <>
            <h1 className="t-section-title">{t("transfer.declinedTitle")}</h1>
            <p className="t-body break-words">
              {t("transfer.declinedCopy", { id })}
            </p>
          </>
        ) : (
          <div role="alert" className="flex flex-col gap-y-2 bg-danger-bg px-4 py-3">
            <p className="text-meta text-danger">{t("transfer.declineError")}</p>
            {error && (
              <p className="break-words text-meta text-ink-soft">
                {t("transfer.errorDetail", { error })}
              </p>
            )}
          </div>
        )}
        <LocalizedClientLink
          href="/account"
          className={buttonVariants({ variant: "secondary", className: "self-start" })}
        >
          {t("transfer.backToAccount")}
        </LocalizedClientLink>
      </div>
    </div>
  )
}
