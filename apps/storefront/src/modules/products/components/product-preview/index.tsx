import { HttpTypes } from "@medusajs/types"

import { getProductPrice } from "@lib/util/get-product-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import CardImage from "@modules/products/components/card-image"
import QuickAdd from "@modules/store/components/quick-add"
import PreviewPrice from "./price"

/**
 * Carte produit commune (catégories, collections, recherche, home,
 * produits liés).
 *
 * `natural` (défaut false) = ratio naturel pleine largeur, carte du
 * store LV : jamais recadrée, jamais letterboxée — les sources mixtes
 * (4:3, 1:1, packs 3:4) s'affichent entières. Sans `natural` : frame
 * 4/3 avec voile + zoom (home / rails éditoriaux).
 *
 * Quick-add : « Ajouter au panier » au survol sur desktop (langage LV),
 * toujours visible sur mobile (tactile, pas de hover).
 */
export default async function ProductPreview({
  product,
  region: _region,
  natural = false,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
  natural?: boolean
}) {
  const { cheapestPrice } = getProductPrice({ product })
  const image = product.thumbnail || product.images?.[0]?.url

  const caption = (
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
  )

  if (natural) {
    return (
      <div className="group" data-testid="product-wrapper">
        {/* Ratio naturel pleine largeur — grille LV « collée », jamais coupée */}
        <div className="relative w-full">
          <LocalizedClientLink
            href={`/products/${product.handle}`}
            className="block w-full"
          >
            <CardImage src={image || ""} alt={product.title || ""} natural />
          </LocalizedClientLink>
          <QuickAdd handle={product.handle} />
        </div>
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="block"
        >
          {caption}
        </LocalizedClientLink>
      </div>
    )
  }

  return (
    <div className="group" data-testid="product-wrapper">
      {/* Image — language carte commune : 4/3, zoom 900 ms ease-luxury, voile */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-ivory-deep/40">
        <LocalizedClientLink
          href={`/products/${product.handle}`}
          className="block h-full w-full"
        >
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
        </LocalizedClientLink>
        <QuickAdd handle={product.handle} />
      </div>
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="block"
      >
        {caption}
      </LocalizedClientLink>
    </div>
  )
}