"use client"

import { useT } from "@lib/i18n"
import { convertToLocale } from "@lib/util/money"
import { getNetContent, unitPrice } from "@lib/util/unit-price"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

type LineItemMeasurePriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
  className?: string
}

type ProductLike = {
  title?: string | null
  subtitle?: string | null
  metadata?: Record<string, unknown> | null
}

/**
 * Prix au litre / au kilo d'une ligne (OIP art. 5) — « CHF 13 000 / l »,
 * petit gris sous le prix. Calculé sur le prix unitaire TTC courant ; rien
 * n'est affiché si le contenu net est inconnu (coffrets, sets).
 */
const LineItemMeasurePrice = ({
  item,
  currencyCode,
  className,
}: LineItemMeasurePriceProps) => {
  const t = useT()
  const product = ((item as { product?: ProductLike | null }).product ??
    item.variant?.product ??
    null) as ProductLike | null

  const net = getNetContent(
    {
      title: product?.title ?? item.product_title,
      subtitle: product?.subtitle ?? item.product_subtitle,
      metadata: product?.metadata ?? null,
    },
    item.variant_title ?? item.variant?.title
  )
  const quantity = item.quantity || 1
  const perItem = (item.total ?? item.unit_price * quantity) / quantity
  const unit = unitPrice(perItem, net)

  if (!unit) return null

  const amount = convertToLocale({
    amount: Math.round(unit.perUnit * 100) / 100,
    currency_code: currencyCode,
  })

  return (
    <span
      className={clx("block text-2xs leading-snug text-ink-muted", className)}
      data-testid="product-measure-price"
    >
      {t(unit.unitLabel === "l" ? "price.perLitre" : "price.perKilo", {
        amount,
      })}
    </span>
  )
}

export default LineItemMeasurePrice
