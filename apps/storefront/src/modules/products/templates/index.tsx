import React, { Suspense } from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductRitual from "@modules/products/components/product-ritual"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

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

  return (
    <>
      <div
        className="content-container grid grid-cols-1 gap-x-14 gap-y-12 py-10 small:grid-cols-2 small:py-16"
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
        </div>
      </div>

      <ProductRitual />

      <div
        className="content-container my-16 small:my-32"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate