"use client"

import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"
import { useT } from "@lib/i18n"

type LineItemOptionsProps = {
  variant: HttpTypes.StoreProductVariant | undefined
  "data-testid"?: string
  "data-value"?: HttpTypes.StoreProductVariant
}

const LineItemOptions = ({
  variant,
  "data-testid": dataTestid,
  "data-value": dataValue,
}: LineItemOptionsProps) => {
  const t = useT()
  return (
    <Text
      data-testid={dataTestid}
      data-value={dataValue}
      className="inline-block text-sm text-ink-soft w-full overflow-hidden text-ellipsis"
    >
      {t("order.variant")}{variant?.title}
    </Text>
  )
}

export default LineItemOptions
