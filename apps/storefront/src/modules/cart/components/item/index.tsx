"use client"

import { lineItemsToAnalytics } from "@lib/analytics/line-items"
import { clx } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import { HttpTypes } from "@medusajs/types"
import CartItemSelect from "@modules/cart/components/cart-item-select"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LineItemMeasurePrice from "@modules/common/components/line-item-measure-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Spinner from "@modules/common/icons/spinner"
import Thumbnail from "@modules/products/components/thumbnail"
import { useState } from "react"
import { typo } from "@lib/util/typography"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

/**
 * Ligne panier canonique (liste, pas de tableau — lisible à 320 px) :
 * vignette carrée | titre + variante + prix | quantité + retrait.
 * `preview` = version compacte du récapitulatif checkout.
 */
const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const t = useT()
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .catch((err) => {
        setError(err.message)
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const maxQuantity = 10
  const isPreview = type === "preview"

  return (
    <li
      className={clx(
        "grid items-start border-b border-hairline last:border-b-0",
        isPreview
          ? "grid-cols-[64px_1fr] gap-x-4 py-4"
          : "grid-cols-[88px_1fr] gap-x-5 py-6 small:grid-cols-[120px_1fr] small:gap-x-8 small:py-8"
      )}
      data-testid="product-row"
    >
      <LocalizedClientLink
        href={`/products/${item.product_handle}`}
        className="block"
        aria-label={item.product_title ?? undefined}
      >
        <Thumbnail
          thumbnail={item.thumbnail}
          images={item.variant?.product?.images}
          size="square"
          alt={item.product_title ?? ""}
        />
      </LocalizedClientLink>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-x-4">
          <div className="min-w-0">
            <LocalizedClientLink
              href={`/products/${item.product_handle}`}
              className="t-product-name transition-colors duration-200 hover:text-gold-deep"
              data-testid="product-title"
            >
              {typo(item.product_title)}
            </LocalizedClientLink>
            <div className="mt-1">
              <LineItemOptions
                variant={item.variant}
                data-testid="product-variant"
              />
            </div>
          </div>
          <div className="shrink-0 text-right">
            <LineItemPrice
              item={item}
              style="tight"
              currencyCode={currencyCode}
            />
            <LineItemMeasurePrice
              item={item}
              currencyCode={currencyCode}
              className="mt-1"
            />
          </div>
        </div>

        {isPreview ? (
          <p className="mt-2 t-meta">
            {item.quantity} ×{" "}
            <LineItemUnitPrice
              item={item}
              style="tight"
              currencyCode={currencyCode}
              inline
            />
          </p>
        ) : (
          <>
            {item.quantity > 1 && (
              <p className="mt-2 t-meta">
                <LineItemUnitPrice
                  item={item}
                  style="tight"
                  currencyCode={currencyCode}
                  inline
                />{" "}
                / {t("cart.unit")}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 small:mt-6">
              <CartItemSelect
                label={t("common.quantity")}
                value={item.quantity}
                onChange={(event) =>
                  changeQuantity(parseInt(event.target.value))
                }
                data-testid="product-select-button"
              >
                {Array.from(
                  { length: Math.max(maxQuantity, item.quantity) },
                  (_, i) => (
                    <option value={i + 1} key={i}>
                      {i + 1}
                    </option>
                  )
                )}
              </CartItemSelect>
              <DeleteButton
                id={item.id}
                data-testid="product-delete-button"
                analyticsItem={lineItemsToAnalytics([item])[0]}
                currency={currencyCode}
              >
                {t("common.remove")}
              </DeleteButton>
              {updating && <Spinner />}
            </div>
            <ErrorMessage error={error} data-testid="product-error-message" />
          </>
        )}
      </div>
    </li>
  )
}

export default Item
