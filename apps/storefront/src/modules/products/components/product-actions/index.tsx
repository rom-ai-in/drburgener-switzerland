"use client"

import { addToCart } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import { useIntersection } from "@lib/hooks/use-in-view"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { HttpTypes } from "@medusajs/types"
import { Button, clx } from "@modules/common/components/ui"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname } from "next/navigation"
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import QuantityStepper from "@modules/common/components/quantity-stepper"
import AdvisorLine from "./advisor-line"
import MobileActions from "./mobile-actions"
import StickyBar from "../sticky-bar"
import { useRouter } from "next/navigation"
import { track, toItem } from "@lib/analytics/track"
import WishlistHeart from "@modules/wishlist/components/wishlist-heart"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const getDefaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const t = useT()
  // Preselected on the server so the form posts a valid variant without JavaScript.
  // The page is statically rendered, so `?v_id=` is applied after hydration.
  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => optionsAsKeymap(getDefaultVariant(product)?.options ?? null) ?? {}
  )
  const [isUrlVariantApplied, setIsUrlVariantApplied] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const countryCode = useParams().countryCode as string

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const variantId = new URLSearchParams(window.location.search).get("v_id")
    const variant = product.variants?.find((v) => v.id === variantId)
    if (variant) {
      setOptions(optionsAsKeymap(variant.options) ?? {})
    }
    setIsUrlVariantApplied(true)
  }, [product.variants])

  useEffect(() => {
    if (!isUrlVariantApplied) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant, isUrlVariantApplied])

  const inStock = useMemo(
    () => isVariantInStock(selectedVariant),
    [selectedVariant]
  )

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)

    await addToCart({
      variantId: selectedVariant.id,
      quantity,
      countryCode,
    })
    notifyCartUpdated()
    track("add_to_cart", {
      currency: selectedVariant.calculated_price?.currency_code ?? undefined,
      items: [
        toItem({
          handle: product.handle,
          title: product.title,
          variant: selectedVariant.title,
          price: selectedVariant.calculated_price?.calculated_amount,
          quantity,
        }),
      ],
    })

    setIsAdding(false)
  }

  // GA4 view_item : une fois par fiche ouverte (garde-fou double effet dev)
  const viewTracked = useRef<string | null>(null)
  useEffect(() => {
    if (viewTracked.current === product.id) return
    viewTracked.current = product.id
    const v = getDefaultVariant(product)
    track("view_item", {
      currency: v?.calculated_price?.currency_code ?? undefined,
      items: [
        toItem({
          handle: product.handle,
          title: product.title,
          variant: v?.title,
          price: v?.calculated_price?.calculated_amount,
        }),
      ],
    })
  }, [product.id])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleAddToCart()
  }

  return (
    <>
      <div className="flex flex-col gap-y-2" ref={actionsRef}>
        <form
          method="post"
          action={`/${countryCode}/cart/add`}
          onSubmit={handleSubmit}
          className="flex flex-col"
          {...{
            toolname: "add_to_cart",
            tooldescription:
              "Add the selected product variant to the shopping cart",
          }}
        >
          <input type="hidden" name="product_id" value={product.id} />
          <input
            type="hidden"
            name="variant_id"
            value={isValidVariant ? selectedVariant?.id ?? "" : ""}
          />
          <input type="hidden" name="quantity" value={quantity} />
          <div>
            {(product.variants?.length ?? 0) > 1 && (
              <div className="flex flex-col gap-y-4">
                {(product.options || []).map((option) => {
                  return (
                    <div key={option.id}>
                      <OptionSelect
                        option={option}
                        current={options[option.id]}
                        updateOption={setOptionValue}
                        title={option.title ?? ""}
                        name={`options[${option.id}]`}
                        data-testid="product-options"
                        disabled={!!disabled || isAdding}
                      />
                    </div>
                  )
                })}
                <Divider className="mb-6" />
              </div>
            )}
          </div>

          <ProductPrice product={product} variant={selectedVariant} />

          {selectedVariant && isValidVariant && (
            <p
              className="mt-4 flex items-center gap-x-2 t-meta text-ink-soft"
              data-testid="product-availability"
            >
              <span
                aria-hidden
                className={clx(
                  "h-1.5 w-1.5 rounded-full",
                  inStock ? "bg-success" : "bg-ink-muted"
                )}
              />
              {inStock ? t("common.inStock") : t("common.outOfStock")}
            </p>
          )}

          <div className="mt-6 flex items-stretch gap-x-3">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              disabled={!inStock || !!disabled || isAdding || !isValidVariant}
            />
            <Button
              type="submit"
              disabled={
                !inStock ||
                !selectedVariant ||
                !!disabled ||
                isAdding ||
                !isValidVariant
              }
              variant="primary"
              className="min-w-0 flex-1 !px-3 small:!px-8"
              isLoading={isAdding}
              data-testid="add-product-button"
            >
              {!selectedVariant
                ? t("common.selectVariant")
                : !inStock || !isValidVariant
                ? t("common.outOfStock")
                : t("pdp.addToBag")}
            </Button>
            <WishlistHeart
              variant="inline"
              handle={product.handle}
              title={product.title}
              analytics={{
                price: selectedVariant?.calculated_price?.calculated_amount,
                currency: selectedVariant?.calculated_price?.currency_code,
                listName: "pdp",
              }}
            />
          </div>
          <AdvisorLine />
        </form>
        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
        <StickyBar
          product={product}
          variant={selectedVariant}
          show={!inView}
          inStock={inStock}
          isValidVariant={isValidVariant}
          isAdding={isAdding}
          handleAddToCart={handleAddToCart}
        />
      </div>
    </>
  )
}
