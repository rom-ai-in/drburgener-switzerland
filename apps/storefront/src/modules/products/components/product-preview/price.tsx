import { clx } from "@modules/common/components/ui"
import { VariantPrice } from "types/global"

export default async function PreviewPrice({ price }: { price: VariantPrice }) {
  if (!price) {
    return null
  }

  return (
    <span className="flex items-baseline gap-2 whitespace-nowrap">
      {price.price_type === "sale" && (
        <span
          className="text-meta text-ink-muted line-through"
          data-testid="original-price"
        >
          {price.original_price}
        </span>
      )}
      <span
        className={clx(
          "t-price",
          price.price_type === "sale" && "!text-gold-deep"
        )}
        data-testid="price"
      >
        {price.calculated_price}
      </span>
    </span>
  )
}