import { HttpTypes } from "@medusajs/types"

import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LineItemMeasurePrice from "@modules/common/components/line-item-measure-price"
import Thumbnail from "@modules/products/components/thumbnail"
import { typo } from "@lib/util/typography"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
}

/** Ligne de commande (confirmation, détail compte) — grammaire de la ligne panier compacte. */
const Item = ({ item, currencyCode }: ItemProps) => {
  return (
    <li
      className="grid grid-cols-[64px_1fr] items-start gap-x-4 border-b border-hairline py-5 last:border-b-0 small:grid-cols-[80px_1fr] small:gap-x-6"
      data-testid="product-row"
    >
      <Thumbnail
        thumbnail={item.thumbnail}
        size="square"
        alt={item.product_title ?? ""}
      />
      <div className="flex min-w-0 items-start justify-between gap-x-4">
        <div className="min-w-0">
          <p className="t-product-name" data-testid="product-name">
            {typo(item.product_title)}
          </p>
          <div className="mt-1">
            <LineItemOptions variant={item.variant} data-testid="product-variant" />
          </div>
          <p className="mt-2 t-meta">
            <span data-testid="product-quantity">{item.quantity}</span> ×{" "}
            <LineItemUnitPrice
              item={item}
              style="tight"
              currencyCode={currencyCode}
              inline
            />
          </p>
        </div>
        <div className="shrink-0 text-right">
          <LineItemPrice item={item} style="tight" currencyCode={currencyCode} />
          <LineItemMeasurePrice
            item={item}
            currencyCode={currencyCode}
            className="mt-1"
          />
        </div>
      </div>
    </li>
  )
}

export default Item
