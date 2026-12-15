import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

type LineItemUnitPriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  style?: "default" | "tight"
  currencyCode: string
  /** rendu en ligne (dans une phrase « 2 × CHF 390 ») */
  inline?: boolean
}

const LineItemUnitPrice = ({
  item,
  style = "default",
  currencyCode,
  inline,
}: LineItemUnitPriceProps) => {
  const total = item.total ?? 0
  const original_total = item.original_total ?? 0
  const hasReducedPrice = total < original_total

  const percentage_diff = Math.round(
    ((original_total - total) / original_total) * 100
  )

  const Wrapper = inline ? "span" : "div"

  return (
    <Wrapper
      className={clx(
        inline ? "inline" : "flex h-full flex-col justify-center",
        "text-ink-soft"
      )}
    >
      {hasReducedPrice && (
        <span className="mr-1.5 text-ink-muted line-through" data-testid="product-unit-original-price">
          {convertToLocale({
            amount: original_total / item.quantity,
            currency_code: currencyCode,
          })}
        </span>
      )}
      {hasReducedPrice && style === "default" && !inline && (
        <span className="text-gold-deep">-{percentage_diff}%</span>
      )}
      <span
        className={clx({ "text-gold-deep": hasReducedPrice })}
        data-testid="product-unit-price"
      >
        {convertToLocale({
          amount: total / item.quantity,
          currency_code: currencyCode,
        })}
      </span>
    </Wrapper>
  )
}

export default LineItemUnitPrice
