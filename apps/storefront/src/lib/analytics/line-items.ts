import type { HttpTypes } from "@medusajs/types"

import { amount, toItem, type AnalyticsItem } from "./track"

/** Lignes de panier / commande → articles GA4 (sans PII). */
export function lineItemsToAnalytics(
  items: (HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem)[] | null | undefined
): AnalyticsItem[] {
  return (items ?? []).map((it, index) =>
    toItem({
      handle: it.product_handle ?? it.product_id ?? it.id,
      title: it.product_title ?? it.title,
      variant: it.variant_title ?? undefined,
      price: it.unit_price,
      quantity: it.quantity,
      index,
    })
  )
}

/** Charge utile GA4 commune (panier ou commande). */
export function cartPayload(
  c: HttpTypes.StoreCart | HttpTypes.StoreOrder
): { currency: string; value: number | undefined; items: AnalyticsItem[] } {
  return {
    currency: (c.currency_code || "chf").toUpperCase(),
    value: amount(c.total),
    items: lineItemsToAnalytics(c.items),
  }
}
