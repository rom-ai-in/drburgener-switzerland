"use client"

import { convertToLocale } from "@lib/util/money"
import { useLocale, useT } from "@lib/i18n"
import { shippingOptionTitle } from "@lib/util/shipping-title"
import { HttpTypes } from "@medusajs/types"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

/** Livraison (confirmation & détail commande) — grille de blocs libellé/valeur. */
const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const t = useT()
  const locale = useLocale()
  const countryName = (code?: string | null) => {
    if (!code) return ""
    try {
      return new Intl.DisplayNames([locale], { type: "region" }).of(code.toUpperCase()) ?? code.toUpperCase()
    } catch {
      return code.toUpperCase()
    }
  }
  const address = order.shipping_address
  return (
    <section className="border-t border-hairline pt-8">
      <h2 className="t-block-title">{t("order.delivery")}</h2>
      <div className="mt-6 grid grid-cols-1 gap-6 xsmall:grid-cols-2 small:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-y-1" data-testid="shipping-address-summary">
          <p className="t-label mb-1">{t("order.shippingAddress")}</p>
          <p className="text-sm text-ink-soft">
            {address?.first_name} {address?.last_name}
          </p>
          <p className="text-sm text-ink-soft">
            {address?.address_1} {address?.address_2}
          </p>
          <p className="text-sm text-ink-soft">
            {address?.postal_code} {address?.city}
          </p>
          <p className="text-sm text-ink-soft">
            {countryName(address?.country_code)}
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-y-1" data-testid="shipping-contact-summary">
          <p className="t-label mb-1">{t("help.contact")}</p>
          {address?.phone && <p className="text-sm text-ink-soft">{address.phone}</p>}
          <p className="break-words text-sm text-ink-soft">{order.email}</p>
        </div>

        <div className="flex min-w-0 flex-col gap-y-1" data-testid="shipping-method-summary">
          <p className="t-label mb-1">{t("order.method")}</p>
          <p className="text-sm text-ink-soft">
            {shippingOptionTitle(
              t,
              (order.shipping_methods?.[0] as { name?: string }) ?? {}
            )}
          </p>
          <p className="text-sm text-ink-soft">
            {convertToLocale({
              amount: order.shipping_methods?.[0]?.total ?? 0,
              currency_code: order.currency_code,
            })}
          </p>
        </div>
      </div>
    </section>
  )
}

export default ShippingDetails
