import { convertToLocale } from "@lib/util/money"
import { getServerT } from "@lib/i18n/server"
import { formatDayRange, StorePolicies } from "@lib/util/store-policies"

export const PolicyPage = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div className="content-container pb-16 small:pb-24" data-testid="policy-page">
    <header className="page-header max-w-3xl">
      <h1 className="t-page-title">{title}</h1>
    </header>
    <div className="flex max-w-3xl flex-col gap-6 text-body leading-7 text-ink-soft">
      {children}
    </div>
  </div>
)

export const PoliciesUnavailable = async () => {
  const t = await getServerT()
  return (
    <p className="t-body">
      {t("policies.unavailable")}
    </p>
  )
}

export const ShippingSummary = async ({
  policies,
  currencyCode,
}: {
  policies: StorePolicies
  currencyCode: string
}) => {
  const t = await getServerT()
  const rate =
    policies.shippingRate === 0
      ? t("policies.free")
      : convertToLocale({ amount: policies.shippingRate, currency_code: currencyCode })

  return (
    <dl className="panel-quiet grid grid-cols-1 gap-x-8 gap-y-2 xsmall:grid-cols-[auto_1fr] xsmall:gap-y-3">
      <dt className="t-label">
        {t("policies.shippingRate")}
      </dt>
      <dd className="text-ink">{rate}</dd>
      <dt className="t-label">
        {t("policies.processingTime")}
      </dt>
      <dd className="text-ink">
        {formatDayRange(policies.handlingDays)} {t("policies.businessDays")}
      </dd>
      <dt className="t-label">
        {t("policies.deliveryTime")}
      </dt>
      <dd className="text-ink">
        {formatDayRange(policies.transitDays)} {t("policies.businessDays")}{" "}
        {t("policies.afterDispatch")}
      </dd>
    </dl>
  )
}
