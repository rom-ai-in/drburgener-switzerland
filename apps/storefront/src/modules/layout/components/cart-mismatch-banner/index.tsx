"use client"

import { transferCart } from "@lib/data/customer"
import { useT } from "@lib/i18n"
import { ExclamationCircleSolid } from "@medusajs/icons"
import { StoreCart, StoreCustomer } from "@medusajs/types"
import { useState } from "react"

/** Bandeau d'alerte (panier invité non rattaché au compte) — tons « warning » maison. */
function CartMismatchBanner(props: {
  customer: StoreCustomer
  cart: StoreCart
}) {
  const t = useT()
  const { customer, cart } = props
  const [isPending, setIsPending] = useState(false)

  if (!customer || !!cart.customer_id) {
    return
  }

  const handleSubmit = async () => {
    try {
      setIsPending(true)
      await transferCart()
    } catch {
      setIsPending(false)
    }
  }

  return (
    <div
      role="status"
      className="bg-warning-bg text-warning"
      data-testid="cart-mismatch-banner"
    >
      <div className="content-container flex flex-col items-center justify-center gap-2 py-3 text-center text-meta small:flex-row small:gap-4">
        <span className="flex items-center gap-x-2">
          <ExclamationCircleSolid className="h-4 w-4 shrink-0" aria-hidden />
          {t("cart.mismatch")}
        </span>
        <button
          type="button"
          disabled={isPending}
          onClick={handleSubmit}
          className="min-h-[32px] text-2xs font-medium uppercase tracking-caps underline underline-offset-4 transition-opacity hover:opacity-70 disabled:opacity-50"
        >
          {isPending ? t("cart.mismatchPending") : t("cart.mismatchRetry")}
        </button>
      </div>
    </div>
  )
}

export default CartMismatchBanner
