"use client"

import { lineItemsToAnalytics } from "@lib/analytics/line-items"
import {
  Dialog,
  DialogPanel,
  Transition,
} from "@headlessui/react"
import { retrieveCart } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import { CART_UPDATED_EVENT } from "@lib/util/cart-events"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import DeleteButton from "@modules/common/components/delete-button"
import { buttonVariants } from "@modules/common/components/ui"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemMeasurePrice from "@modules/common/components/line-item-measure-price"
import AdvisorContact from "@modules/common/components/advisor-contact"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { usePathname } from "next/navigation"
import { Fragment, useEffect, useRef, useState } from "react"
import { typo } from "@lib/util/typography"

const countItems = (cart?: HttpTypes.StoreCart | null) =>
  cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0

// Typographie utilitaire identique au reste du header.
const TRIGGER_CLASS =
  "text-2xs font-medium uppercase tracking-caps text-ink-soft transition-colors duration-200 hover:text-gold-deep"

/**
 * Panier — drawer maison plein écran (façon maison de luxe) :
 * voile noir translcide + panneau droit 440px qui glisse, liste des
 * articles, TVA suisse, « Passer au paiement » et « Voir le panier ».
 * S'ouvre automatiquement quand un article est ajouté.
 */
const CartDropdown = ({
  cart: serverCart,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  // Statically rendered pages can't read the cart cookie, so the cart is loaded in the browser.
  const [clientCart, setClientCart] = useState<HttpTypes.StoreCart | null>(null)
  const cartState = serverCart ?? clientCart
  const [open, setOpen] = useState(false)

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

  const pathname = usePathname()
  const t = useT()

  // changement de route (retour navigateur, lien…) → tiroir refermé
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // ouverture automatique quand le contenu du panier change (hors page panier)
  useEffect(() => {
    if (itemRef.current !== totalItems && !pathname.includes("/cart")) {
      setOpen(true)
    }
    itemRef.current = totalItems
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalItems])

  return (
    <div className="h-full">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${TRIGGER_CLASS} relative -mr-3 flex h-11 min-w-[44px] items-center justify-center px-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft small:mr-0 small:h-auto small:min-w-0 small:px-0`}
        data-testid="nav-cart-link"
        aria-haspopup="dialog"
        aria-label={`${t("nav.cart")} (${totalItems})`}
      >
        {/* mobile : sac + compteur ; desktop : libellé « Panier (n) » */}
        <span className="relative small:hidden" aria-hidden>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-[19px] w-[19px]"
            stroke="currentColor"
            strokeWidth="1.1"
          >
            <path d="M4 6.5h12l-1 11H5l-1-11Z" />
            <path d="M7.25 8.5V5.75a2.75 2.75 0 0 1 5.5 0V8.5" />
          </svg>
          {totalItems > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ink px-1 text-wordmark font-medium tracking-normal text-ivory">
              {totalItems}
            </span>
          )}
        </span>
        <span className="hidden small:inline" aria-hidden>
          {`${t("nav.cart")} (${totalItems})`}
        </span>
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} className="relative z-drawer">
        {/* voile */}
        <Transition
          show={open}
          as={Fragment}
          enter="transition-opacity duration-500 ease-luxury"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity duration-300 ease-luxury"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-noir/40 backdrop-blur-[2px]" aria-hidden="true" />
        </Transition>

        {/* panneau */}
        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-y-0 right-0 flex max-w-full">
            <Transition
              show={open}
              as={Fragment}
              enter="transition-transform duration-500 ease-luxury"
              enterFrom="translate-x-full"
              enterTo="translate-x-0"
              leave="transition-transform duration-300 ease-luxury"
              leaveFrom="translate-x-0"
              leaveTo="translate-x-full"
            >
              <DialogPanel
                className="flex h-full w-screen max-w-[440px] flex-col bg-ivory-paper text-ink shadow-[-20px_0_50px_-25px_rgba(17,17,17,0.12)]"
                data-testid="nav-cart-dropdown"
              >
                {/* en-tête */}
                <div className="drawer-header">
                  <h3 className="drawer-title">
                    {t("cart.title")}
                    {totalItems > 0 && (
                      <span className="ml-3 text-gold-deep">({totalItems})</span>
                    )}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label={t("common.close")}
                    data-testid="cart-drawer-close"
                    className="drawer-close"
                  >
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>

                {cartState && cartState.items?.length ? (
                  <>
                    {/* articles */}
                    <ul className="drawer-body no-scrollbar flex-1 overflow-y-auto overscroll-contain">
                      {[...cartState.items]
                        .sort((a, b) =>
                          (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                        )
                        .map((item) => (
                          <li
                            className="grid grid-cols-[80px_1fr] gap-x-4 border-b border-hairline py-5 last:border-b-0"
                            key={item.id}
                            data-testid="cart-item"
                          >
                            <LocalizedClientLink
                              href={`/products/${item.product_handle}`}
                              onClick={() => setOpen(false)}
                              aria-label={item.product_title ?? undefined}
                            >
                              <Thumbnail
                                thumbnail={item.thumbnail}
                                images={item.variant?.product?.images}
                                size="square"
                                alt={item.product_title ?? ""}
                              />
                            </LocalizedClientLink>
                            <div className="flex min-w-0 flex-col">
                              <div className="flex items-start justify-between gap-x-4">
                                <div className="min-w-0">
                                  <h3 className="t-product-name line-clamp-2">
                                    <LocalizedClientLink
                                      href={`/products/${item.product_handle}`}
                                      onClick={() => setOpen(false)}
                                      className="transition-colors duration-200 hover:text-gold-deep"
                                      data-testid="product-link"
                                    >
                                      {typo(item.product_title ?? item.title)}
                                    </LocalizedClientLink>
                                  </h3>
                                  <div className="mt-1">
                                    <LineItemOptions
                                      variant={item.variant}
                                      data-testid="cart-item-variant"
                                      data-value={item.variant}
                                    />
                                  </div>
                                  <p
                                    className="mt-1 t-meta"
                                    data-testid="cart-item-quantity"
                                    data-value={item.quantity}
                                  >
                                    {t("common.quantity")} · {item.quantity}
                                  </p>
                                </div>
                                <div className="shrink-0 text-right">
                                  <LineItemPrice
                                    item={item}
                                    style="tight"
                                    currencyCode={cartState.currency_code}
                                  />
                                  <LineItemMeasurePrice
                                    item={item}
                                    currencyCode={cartState.currency_code}
                                    className="mt-1"
                                  />
                                </div>
                              </div>
                              <DeleteButton
                                id={item.id}
                                className="mt-2 self-start"
                                data-testid="cart-item-remove-button"
                                analyticsItem={lineItemsToAnalytics([item])[0]}
                                currency={cartState?.currency_code}
                              >
                                {t("common.remove")}
                              </DeleteButton>
                            </div>
                          </li>
                        ))}
                    </ul>

                    {/* pied — totaux + actions */}
                    <div className="drawer-body flex flex-col gap-y-3 border-t border-hairline py-6">
                      <div className="flex items-center justify-between">
                        <span className="flex flex-col">
                          <span className="t-label text-ink">
                            {t("cart.subtotal")}
                          </span>
                          <span className="mt-1 t-meta">
                            {t("vat.included", {
                              amount: convertToLocale({
                                amount: Math.round(subtotal - subtotal / 1.081),
                                currency_code: cartState.currency_code,
                              }),
                            })}
                          </span>
                        </span>
                        <span
                          className="font-display text-2xl font-light leading-none text-ink"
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
                        href="/checkout"
                        onClick={() => setOpen(false)}
                        className={buttonVariants({ className: "mt-3 w-full" })}
                        data-testid="go-to-checkout-button"
                      >
                        {t("cart.checkout")}
                      </LocalizedClientLink>
                      <LocalizedClientLink
                        href="/cart"
                        onClick={() => setOpen(false)}
                        className={buttonVariants({ variant: "secondary", className: "w-full" })}
                        data-testid="go-to-cart-button"
                      >
                        {t("cart.goToCart")}
                      </LocalizedClientLink>
                      <AdvisorContact variant="compact" className="mt-2 justify-center" />
                    </div>
                  </>
                ) : (
                  <div className="drawer-body flex flex-1 flex-col items-center justify-center py-16 text-center">
                    <p className="font-display text-2xl font-light text-ink">
                      {t("cart.emptyDropdown")}
                    </p>
                    <p className="mt-3 max-w-[28ch] t-body">
                      {t("cart.empty.body")}
                    </p>
                    <LocalizedClientLink
                      href="/store"
                      onClick={() => setOpen(false)}
                      className={buttonVariants({ className: "mt-8" })}
                    >
                      {t("cart.explore")}
                    </LocalizedClientLink>
                  </div>
                )}
              </DialogPanel>
            </Transition>
          </div>
        </div>
      </Dialog>
    </div>
  )
}

export default CartDropdown
