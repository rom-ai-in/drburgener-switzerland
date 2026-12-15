import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/order/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsProps = {
  order: HttpTypes.StoreOrder
}

const Items = ({ order }: ItemsProps) => {
  const items = order.items

  return (
    <ul className="border-t border-hairline" data-testid="products-table">
      {items?.length
        ? [...items]
            .sort((a, b) =>
              (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
            )
            .map((item) => (
              <Item
                key={item.id}
                item={item}
                currencyCode={order.currency_code}
              />
            ))
        : repeat(3).map((i) => <SkeletonLineItem key={i} compact />)}
    </ul>
  )
}

export default Items
