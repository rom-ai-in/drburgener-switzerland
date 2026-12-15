import React from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductRitual from "@modules/products/components/product-ritual"
import ProductProof from "@modules/products/components/product-proof"
import ProductTabs from "@modules/products/components/product-tabs"
import ShareProduct from "@modules/products/components/share-product"
import ProductInfo from "@modules/products/templates/product-info"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "@lib/util/get-product-price"
import TrackProductView from "@modules/catalog/components/recently-viewed/track"
import {
  ProductBreadcrumbs,
  ProductContinue,
} from "@modules/catalog/components/product-trail"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const { cheapestPrice } = getProductPrice({ product })

  return (
    <>
      <TrackProductView
        handle={product.handle!}
        title={product.title}
        thumbnail={product.thumbnail ?? product.images?.[0]?.url ?? null}
        price={cheapestPrice?.calculated_price}
      />
      <div className="content-container pt-6 small:pt-8">
        <ProductBreadcrumbs product={product} countryCode={countryCode} />
      </div>
      <div
        className="content-container grid grid-cols-1 gap-x-14 gap-y-12 pb-10 pt-6 small:grid-cols-2 small:pb-16 small:pt-8"
        data-testid="product-container"
      >
        {/* Gallery — editorial, sticky on desktop */}
        <div className="relative self-start">
          <VariantImageGallery product={product} />
        </div>

        {/* Details — info, price, actions, onboarding, tabs */}
        {/* colonne info collante (LV) : la galerie défile, l'achat reste visible */}
        <div className="flex flex-col gap-y-10 self-start py-2 small:sticky small:top-32">
          <ProductInfo product={product} />
          <ProductActions product={product} region={region} />
          <ProductOnboardingCta />
          <ProductTabs product={product} />
          <ShareProduct title={product.title ?? ""} image={product.thumbnail} />
        </div>
      </div>

      {/* Preuves publiées : résultats chiffrés, ingrédients clés, mode d'emploi */}
      <ProductProof product={product} />

      <ProductRitual />

      <div
        className="content-container mt-16 small:mt-24"
        data-testid="related-products-container"
      >
        {/* PAS de <Suspense> ici : sous un Suspense enveloppant un composant
            serveur async, les composants client (rails, quick-add) ne
            s'hydratent pas en build prod Next 16.5 */}
        <ProductContinue product={product} countryCode={countryCode} />
      </div>
    </>
  )
}

export default ProductTemplate