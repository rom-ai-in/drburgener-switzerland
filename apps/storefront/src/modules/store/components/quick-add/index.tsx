"use client"

import { addToCart } from "@lib/data/cart"
import { getDefaultVariantId } from "@lib/data/quick-add"
import { useT } from "@lib/i18n"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { useParams, useRouter } from "next/navigation"
import { MouseEvent, useState } from "react"

/**
 * Ajout rapide depuis une carte du shop — barre fine qui monte au survol,
 * ajoute la variante par défaut au panier puis déclenche l'ouverture du
 * drawer panier (CART_UPDATED_EVENT). Repli : page produit si pas de variante.
 */
const QuickAdd = ({ handle }: { handle: string }) => {
  const t = useT()
  const router = useRouter()
  const { countryCode } = useParams() as { countryCode: string }
  const [state, setState] = useState<"idle" | "adding" | "added">("idle")

  const onAdd = async (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (state !== "idle") return
    setState("adding")
    try {
      const variantId = await getDefaultVariantId(handle)
      if (!variantId) {
        router.push(`/products/${handle}`)
        return
      }
      await addToCart({ variantId, quantity: 1, countryCode })
      notifyCartUpdated()
      setState("added")
      setTimeout(() => setState("idle"), 1600)
    } catch {
      router.push(`/products/${handle}`)
    }
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      data-testid="quick-add-button"
      aria-label={t("store.quickAdd")}
      className="absolute inset-x-3 bottom-3 z-10 flex h-11 translate-y-0 items-center justify-center bg-noir/90 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-champagne opacity-100 backdrop-blur-sm transition-all duration-300 ease-luxury hover:bg-gold-deep focus:opacity-100 small:translate-y-2 small:opacity-0 small:group-hover:translate-y-0 small:group-hover:opacity-100"
    >
      {state === "added"
        ? `✓ ${t("store.quickAdded")}`
        : state === "adding"
          ? "···"
          : t("store.quickAdd")}
    </button>
  )
}

export default QuickAdd
