"use client"

import { useT } from "@lib/i18n"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { Button, clx } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { typo } from "@lib/util/typography"

type StickyBarProps = {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  show: boolean
  inStock: boolean | undefined
  isValidVariant: boolean | undefined
  isAdding: boolean
  handleAddToCart: () => Promise<null | undefined> | void
}

/**
 * Barre sticky desktop (façon Dior/Apple) : le bouton d'achat principal
 * having scrolled out of the viewport, une barre fixe en bas de page
 * rappelle la sélection (vignette, nom, prix, ajouter à la sacoche).
 * Mobile : MobileActions prend le relais (small:hidden ici).
 */
export default function StickyBar({
  product,
  variant,
  show,
  inStock,
  isValidVariant,
  isAdding,
  handleAddToCart,
}: StickyBarProps) {
  const t = useT()
  const { variantPrice } = getProductPrice({ product, variantId: variant?.id })
  const visible = show && !!variant && isValidVariant && inStock

  return (
    <div
      className={clx(
        "fixed inset-x-0 bottom-0 z-40 hidden border-t border-hairline bg-ivory-paper/95 backdrop-blur-md transition-all duration-500 ease-luxury small:block",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-full opacity-0"
      )}
      data-testid="sticky-add-to-bag"
      aria-hidden={!visible}
    >
      <div className="content-container flex h-[76px] items-center gap-x-5">
        {product.thumbnail && (
          <LocalizedClientLink
            href={`/products/${product.handle}`}
            className="shrink-0"
            tabIndex={visible ? 0 : -1}
          >
            <img
              src={product.thumbnail}
              alt={product.title}
              className="h-14 w-14 object-contain bg-ivory-deep/40"
              loading="lazy"
              decoding="async"
            />
          </LocalizedClientLink>
        )}
        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <span className="truncate font-display text-base font-light text-ink">
            {typo(product.title)}
          </span>
          <span className="mt-0.5 t-eyebrow">
            {t("pdp.sticky.label")}
          </span>
        </div>
        {variantPrice && (
          <span
            className="hidden text-lg font-light tracking-wide text-ink small:block"
            data-testid="sticky-price"
          >
            {variantPrice.calculated_price}
          </span>
        )}
        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding}
          isLoading={isAdding}
          variant="primary"
          className="h-11 w-auto shrink-0 px-10"
          data-testid="sticky-add-button"
        >
          {t("pdp.addToBag")}
        </Button>
      </div>
    </div>
  )
}
