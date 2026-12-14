"use client"

import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react"
import { retrieveCart } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import { CART_UPDATED_EVENT } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useRef, useState } from "react"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

// Typographie utilitaire identique au reste du header.
const TRIGGER_CLASS =
  "text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-soft transition-colors duration-200 hover:text-gold-deep"

const CartDropdown = ({
  cart: serverCart,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  // Statically rendered pages can't read the cart cookie, so the cart is loaded in the browser.
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cartState = serverCart ?? clientCart
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timeout | undefined>(
    undefined
  )
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)

  const open = () => setCartDropdownOpen(true)
  const close = () => setCartDropdownOpen(false)

  const totalItems = countItems(cartState)

  const subtotal = cartState?.subtotal ?? 0
  const itemRef = useRef<number>(totalItems || 0)

  useEffect(() => {
    if (serverCart) {
      return
    }

    let isInitialLoad = true
    const load = () =>
      retrieveCart()
        .then((cart) => {
          if (isInitialLoad) {
            // Don't auto-open the dropdown for items that were already in the cart.
            itemRef.current = countItems(cart)
            isInitialLoad = false
          }
          setClientCart(cart)
        })
        .catch(() => {})

    load()
    window.addEventListener(CART_UPDATED_EVENT, load)
    return () => window.removeEventListener(CART_UPDATED_EVENT, load)
  }, [serverCart])

  const timedOpen = () => {
    open()

    const timer = setTimeout(close, 5000)

    setActiveTimer(timer)
  }

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }

    open()
  }

  // Clean up the timer when the component unmounts
  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()
  const t = useT()

  // open cart dropdown when modifying the cart items, but only if we're not on the cart page
  useEffect(() => {
    if (itemRef.current !== totalItems && !pathname.includes("/cart")) {
      timedOpen()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems, itemRef.current])

  return (
    <div
      className="h-full z-50"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <Popover className="relative h-full">
        <PopoverButton className="h-full focus:outline-none">
          <LocalizedClientLink
            className={TRIGGER_CLASS}
            href="/cart"
            data-testid="nav-cart-link"
          >{`${t("nav.cart")} (${totalItems})`}</LocalizedClientLink>
        </PopoverButton>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition-all duration-300 ease-luxury"
          enterFrom="opacity-0 -translate-y-2"
          enterTo="opacity-100 translate-y-0"
          leave="transition-all duration-200 ease-luxury"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 -translate-y-2"
        >
          <PopoverPanel
            static
            className="hidden small:block absolute top-[calc(100%+1px)] right-0 w-[420px] border-x border-b border-hairline bg-ivory-paper text-ink shadow-[0_40px_90px_-40px_rgba(20,17,12,0.45)]"
            data-testid="nav-cart-dropdown"
          >
            <div className="flex items-center justify-center border-b border-hairline px-6 py-5">
              <h3 className="font-display text-base font-medium uppercase tracking-[0.28em] text-ink">
                {t("cart.title")}
              </h3>
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <div className="no-scrollbar grid max-h-[402px] grid-cols-1 gap-y-8 overflow-y-scroll px-6 py-6">
                  {cartState.items
                    .sort((a, b) => {
                      return (a.created_at ?? "") > (b.created_at ?? "")
                        ? -1
                        : 1
                    })
                    .map((item) => (
                      <div
                        className="grid grid-cols-[122px_1fr] gap-x-4"
                        key={item.id}
                        data-testid="cart-item"
                      >
                        <LocalizedClientLink
                          href={`/products/${item.product_handle}`}
                          className="w-24"
                        >
                          <Thumbnail
                            thumbnail={item.thumbnail}
                            images={item.variant?.product?.images}
                            size="square"
                          />
                        </LocalizedClientLink>
                        <div className="flex flex-col justify-between flex-1">
                          <div className="flex flex-col flex-1">
                            <div className="flex items-start justify-between">
                              <div className="flex flex-col overflow-ellipsis whitespace-nowrap mr-4 w-[180px]">
                                <h3 className="overflow-hidden text-ellipsis text-[0.9rem] text-ink">
                                  <LocalizedClientLink
                                    href={`/products/${item.product_handle}`}
                                    data-testid="product-link"
                                  >
                                    {item.title}
                                  </LocalizedClientLink>
                                </h3>
                                <LineItemOptions
                                  variant={item.variant}
                                  data-testid="cart-item-variant"
                                  data-value={item.variant}
                                />
                                <span
                                  className="mt-1 text-[0.75rem] text-ink-muted"
                                  data-testid="cart-item-quantity"
                                  data-value={item.quantity}
                                >
                                  {`${t("common.quantity")}: ${item.quantity}`}
                                </span>
                              </div>
                              <div className="flex justify-end">
                                <LineItemPrice
                                  item={item}
                                  style="tight"
                                  currencyCode={cartState.currency_code}
                                />
                              </div>
                            </div>
                          </div>
                          <DeleteButton
                            id={item.id}
                            className="mt-1 text-[0.75rem]"
                            data-testid="cart-item-remove-button"
                          >
                            {t("common.remove")}
                          </DeleteButton>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="flex flex-col gap-y-5 border-t border-hairline p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex flex-col">
                      <span className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink">
                        {t("cart.subtotal")}
                      </span>
                      <span className="mt-0.5 text-[0.62rem] normal-case tracking-normal text-ink-muted">
                        {t("vat.included", {
                          amount: convertToLocale({
                            amount: Math.round(subtotal - subtotal / 1.081),
                            currency_code: cartState.currency_code,
                          }),
                        })}
                      </span>
                    </span>
                    <span
                      className="text-[0.95rem] font-medium text-ink"
                      data-testid="cart-subtotal"
                      data-value={subtotal}
                    >
                      {convertToLocale({
                        amount: subtotal,
                        currency_code: cartState.currency_code,
                      })}
                    </span>
                  </div>
                  <LocalizedClientLink
                    href="/cart"
                    className="flex h-12 w-full items-center justify-center bg-noir text-[0.7rem] font-medium uppercase tracking-[0.24em] text-champagne transition-colors duration-200 hover:bg-gold-deep"
                    data-testid="go-to-cart-button"
                  >
                    {t("cart.goToCart")}
                  </LocalizedClientLink>
                </div>
              </>
            ) : (
              <div>
                <div className="flex flex-col items-center justify-center gap-y-4 py-16">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-soft text-[0.8rem] text-gold-deep">
                    <span>0</span>
                  </div>
                  <span className="text-[0.85rem] text-ink-soft">
                    {t("cart.emptyDropdown")}
                  </span>
                  <LocalizedClientLink
                    href="/store"
                    onClick={close}
                    className="mt-2 flex h-11 items-center justify-center bg-noir px-8 text-[0.66rem] font-medium uppercase tracking-[0.24em] text-champagne transition-colors duration-200 hover:bg-gold-deep"
                  >
                    <span className="sr-only">Go to all products page</span>
                    {t("cart.explore")}
                  </LocalizedClientLink>
                </div>
              </div>
            )}
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown
