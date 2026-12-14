import { HttpTypes } from "@medusajs/types"

import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import CardImage from "@modules/products/components/card-image"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({ product })
  const image = product.thumbnail || product.images?.[0]?.url

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group block"
      data-testid="product-wrapper"
    >
      {/* Image — language carte commune : 4/5, zoom 900 ms ease-luxury, voile */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-deep/50">
        {image ? (
          <CardImage src={image} alt={product.title || ""} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <PlaceholderImage size={32} />
          </div>
        )}
        {/* Hover veil + sheen */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-noir/0 transition-colors duration-500 group-hover:bg-noir/[0.04]"
        />
      </div>

      {/* Caption */}
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3
          className="min-w-0 flex-1 text-[0.92rem] font-normal leading-snug tracking-[0.01em] text-ink transition-colors duration-200 group-hover:text-gold-deep"
          data-testid="product-title"
        >
          {product.title}
        </h3>
        {cheapestPrice && (
          <span className="shrink-0">
            <PreviewPrice price={cheapestPrice} />
          </span>
        )}
      </div>
    </LocalizedClientLink>
  )
}
