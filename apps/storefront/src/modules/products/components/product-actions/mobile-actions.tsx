import { Dialog, Transition } from "@headlessui/react"
import BottomBar from "@modules/common/components/bottom-bar"
import { Button, clx } from "@modules/common/components/ui"
import React, { Fragment, useMemo } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"
import ChevronDown from "@modules/common/icons/chevron-down"
import X from "@modules/common/icons/x"

import { getProductPrice } from "@lib/util/get-product-price"
import OptionSelect from "./option-select"
import { HttpTypes } from "@medusajs/types"
import { useT } from "@lib/i18n"
import { isSimpleProduct } from "@lib/util/product"
import { typo } from "@lib/util/typography"
import WishlistHeart from "@modules/wishlist/components/wishlist-heart"

type MobileActionsProps = {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  options: Record<string, string | undefined>
  updateOptions: (title: string, value: string) => void
  inStock?: boolean
  handleAddToCart: () => void
  isAdding?: boolean
  show: boolean
  optionsDisabled: boolean
}

const MobileActions: React.FC<MobileActionsProps> = ({
  product,
  variant,
  options,
  updateOptions,
  inStock,
  handleAddToCart,
  isAdding,
  show,
  optionsDisabled,
}) => {
  const { state, open, close } = useToggleState()

  const price = getProductPrice({
    product: product,
    variantId: variant?.id,
  })

  const t = useT()

  const selectedPrice = useMemo(() => {
    if (!price) {
      return null
    }
    const { variantPrice, cheapestPrice } = price

    return variantPrice || cheapestPrice || null
  }, [price])

  const isSimple = isSimpleProduct(product)

  return (
    <>
      {/* barre d'achat mobile — portail + couche canonique (BottomBar) */}
      <BottomBar
        visible={show}
        className="small:hidden"
        data-testid="mobile-actions"
      >
        <div className="flex flex-col gap-y-3 px-6 py-3">
          <div className="flex items-baseline justify-between gap-x-4">
            <span
              className="t-product-name min-w-0 truncate"
              data-testid="mobile-title"
            >
              {typo(product.title)}
            </span>
            {selectedPrice && (
              <span className="flex shrink-0 items-baseline gap-x-2">
                {selectedPrice.price_type === "sale" && (
                  <span className="text-meta text-ink-muted line-through">
                    {selectedPrice.original_price}
                  </span>
                )}
                <span
                  className={clx("t-price text-ink", {
                    "!text-gold-deep": selectedPrice.price_type === "sale",
                  })}
                >
                  {selectedPrice.calculated_price}
                </span>
              </span>
            )}
          </div>
          <div className="flex w-full items-stretch gap-x-3">
          <div
            className={clx("grid min-w-0 flex-1 grid-cols-2 gap-x-3", {
              "!grid-cols-1": isSimple,
            })}
          >
            {!isSimple && (
              <Button
                type="button"
                onClick={open}
                variant="secondary"
                className="w-full px-4"
                data-testid="mobile-actions-button"
              >
                <span className="flex w-full items-center justify-between gap-x-2">
                  <span className="truncate">
                    {variant
                      ? Object.values(options).join(" / ")
                      : t("common.selectVariant")}
                  </span>
                  <ChevronDown />
                </span>
              </Button>
            )}
            <Button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock || !variant}
              className="w-full px-4"
              isLoading={isAdding}
              data-testid="mobile-cart-button"
            >
              {!variant
                ? t("common.selectVariant")
                : !inStock
                ? t("common.outOfStock")
                : t("pdp.addToBag")}
            </Button>
          </div>
          <WishlistHeart variant="inline" handle={product.handle} title={product.title} />
          </div>
        </div>
      </BottomBar>
      <Transition appear show={state} as={Fragment}>
        <Dialog as="div" className="relative z-modal" onClose={close}>
          <Transition.Child
            as={Fragment}
            enter="transition duration-500 ease-luxury"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition duration-300 ease-luxury"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-noir/75 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed bottom-0 inset-x-0">
            <div className="flex min-h-full h-full items-center justify-center text-center">
              <Transition.Child
                as={Fragment}
                enter="transition duration-500 ease-luxury"
                enterFrom="translate-y-full opacity-0"
                enterTo="translate-y-0 opacity-100"
                leave="transition duration-300 ease-luxury"
                leaveFrom="translate-y-0 opacity-100"
                leaveTo="translate-y-full opacity-0"
              >
                <Dialog.Panel
                  className="w-full h-full transform overflow-hidden text-left flex flex-col gap-y-3"
                  data-testid="mobile-actions-modal"
                >
                  <div className="w-full flex justify-end pr-6">
                    <button
                      onClick={close}
                      className="bg-ivory-paper w-12 h-12 rounded-full text-ink flex justify-center items-center"
                      data-testid="close-modal-button"
                      aria-label={t("common.close")}
                    >
                      <X />
                    </button>
                  </div>
                  <div className="bg-ivory-paper px-6 pb-[max(3rem,env(safe-area-inset-bottom))] pt-10">
                    {(product.variants?.length ?? 0) > 1 && (
                      <div className="flex flex-col gap-y-6">
                        {(product.options || []).map((option) => {
                          return (
                            <div key={option.id}>
                              <OptionSelect
                                option={option}
                                current={options[option.id]}
                                updateOption={updateOptions}
                                title={option.title ?? ""}
                                name={`mobile-options[${option.id}]`}
                                disabled={optionsDisabled}
                              />
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileActions
