"use client"

import { convertToLocale } from "@lib/util/money"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@modules/common/components/ui"

import Divider from "@modules/common/components/divider"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const t = useT()
  return (
    <div>
      <Heading
        level="h2"
        className="font-display text-2xl font-light text-ink my-6"
      >
        {t("order.delivery")}
      </Heading>
      <div className="flex flex-col items-start gap-x-8 gap-y-6 small:flex-row">
        <div
          className="flex flex-col w-full small:w-1/3"
          data-testid="shipping-address-summary"
        >
          <Text className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
            {t("order.shippingAddress")}
          </Text>
          <Text className="text-sm text-ink-soft">
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </Text>
          <Text className="text-sm text-ink-soft">
            {order.shipping_address?.address_1}{" "}
            {order.shipping_address?.address_2}
          </Text>
          <Text className="text-sm text-ink-soft">
            {order.shipping_address?.postal_code},{" "}
            {order.shipping_address?.city}
          </Text>
          <Text className="text-sm text-ink-soft">
            {order.shipping_address?.country_code?.toUpperCase()}
          </Text>
        </div>

        <div
          className="flex flex-col w-full small:w-1/3"
          data-testid="shipping-contact-summary"
        >
          <Text className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
            {t("help.contact")}
          </Text>
          <Text className="text-sm text-ink-soft">
            {order.shipping_address?.phone}
          </Text>
          <Text className="text-sm text-ink-soft">{order.email}</Text>
        </div>

        <div
          className="flex flex-col w-full small:w-1/3"
          data-testid="shipping-method-summary"
        >
          <Text className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.2em] text-gold-deep">
            {t("order.method")}
          </Text>
          <Text className="text-sm text-ink-soft">
            {(order.shipping_methods?.[0] as { name?: string })?.name} (
            {convertToLocale({
              amount: order.shipping_methods?.[0]?.total ?? 0,
              currency_code: order.currency_code,
            })}
            )
          </Text>
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default ShippingDetails
