import { getPercentageDiff } from "@lib/util/get-percentage-diff"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

type LineItemPriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  style?: "default" | "tight"
  currencyCode: string
}

/** Total de ligne : prix courant encre, prix barré discret, remise en or. */
const LineItemPrice = ({
  item,
  style = "default",
  currencyCode,
}: LineItemPriceProps) => {
  const { total, original_total } = item
  const originalPrice = original_total ?? 0
  const currentPrice = total ?? 0
  const hasReducedPrice = currentPrice < originalPrice

  return (
    <div className="flex flex-col items-end gap-y-0.5">
      {hasReducedPrice && (
        <span className="flex items-baseline gap-x-2 text-meta">
          <span
            className="text-ink-muted line-through"
            data-testid="product-original-price"
          >
            {convertToLocale({
              amount: originalPrice,
              currency_code: currencyCode,
            })}
          </span>
          {style === "default" && (
            <span className="text-gold-deep">
              -{getPercentageDiff(originalPrice, currentPrice || 0)}%
            </span>
          )}
        </span>
      )}
      <span
        className={clx("text-sm text-ink", {
          "text-gold-deep": hasReducedPrice,
        })}
        data-testid="product-price"
      >
        {convertToLocale({
          amount: currentPrice,
          currency_code: currencyCode,
        })}
      </span>
    </div>
  )
}

export default LineItemPrice
