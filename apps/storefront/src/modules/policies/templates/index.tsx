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
  <div className="content-container py-12 max-w-3xl" data-testid="policy-page">
    <h1 className="font-display text-3xl font-light text-ink">{title}</h1>
    <div className="mt-8 flex flex-col gap-6 text-[0.9rem] leading-7 text-ink-soft">
      {children}
    </div>
  </div>
)

export const PoliciesUnavailable = async () => {
  const t = await getServerT()
  return (
    <p className="text-[0.9rem] leading-7 text-ink-soft">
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
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
      <dt className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
        {t("policies.shippingRate")}
      </dt>
      <dd className="text-ink">{rate}</dd>
      <dt className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
        {t("policies.processingTime")}
      </dt>
      <dd className="text-ink">
        {formatDayRange(policies.handlingDays)} {t("policies.businessDays")}
      </dd>
      <dt className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-muted">
        {t("policies.deliveryTime")}
      </dt>
      <dd className="text-ink">
        {formatDayRange(policies.transitDays)} {t("policies.businessDays")}{" "}
        {t("policies.afterDispatch")}
      </dd>
    </dl>
  )
}
