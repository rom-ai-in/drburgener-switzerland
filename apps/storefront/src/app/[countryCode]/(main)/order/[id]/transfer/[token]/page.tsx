import { getServerT } from "@lib/i18n/server"
import TransferActions from "@modules/order/components/transfer-actions"

export default async function TransferPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>
}) {
  const { id, token } = await params
  const t = await getServerT()

  return (
    <div className="content-container section flex justify-center">
      <div className="flex w-full max-w-xl flex-col gap-y-6">
        <span className="t-eyebrow">{t("transfer.eyebrow")}</span>
        <h1 className="t-section-title break-words">
          {t("transfer.title", { id })}
        </h1>
        <p className="t-body break-words">{t("transfer.copy", { id })}</p>
        <div className="panel-quiet flex flex-col gap-y-3">
          <p className="t-body">{t("transfer.consequence")}</p>
          <p className="t-body">{t("transfer.ignore")}</p>
        </div>
        <TransferActions id={id} token={token} />
      </div>
    </div>
  )
}
