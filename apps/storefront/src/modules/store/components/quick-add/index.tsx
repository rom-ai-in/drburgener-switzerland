"use client"

import { addToCart } from "@lib/data/cart"
import { getDefaultVariantId } from "@lib/data/quick-add"
import { useT } from "@lib/i18n"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { track } from "@lib/analytics/track"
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
        router.push(`/${countryCode}/products/${handle}`)
        return
      }
      await addToCart({ variantId, quantity: 1, countryCode })
      notifyCartUpdated()
      track("add_to_cart", { items: [{ item_id: handle, quantity: 1, item_list_name: "quick_add" }] })
      setState("added")
      setTimeout(() => setState("idle"), 1600)
    } catch {
      router.push(`/${countryCode}/products/${handle}`)
    }
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      data-testid="quick-add-button"
      aria-label={t("store.quickAdd")}
      className="absolute bottom-2 right-2 z-raised flex h-10 w-10 items-center justify-center border border-hairline bg-ivory-paper/95 text-ink backdrop-blur-sm transition-all duration-300 ease-luxury hover:bg-noir hover:text-champagne focus:opacity-100 small:inset-x-3 small:bottom-3 small:right-auto small:h-11 small:w-auto small:translate-y-2 small:whitespace-nowrap small:border-0 small:bg-noir/90 small:px-2 small:text-2xs small:font-medium small:uppercase small:tracking-caps-lg small:text-champagne small:opacity-0 small:hover:bg-gold-deep small:group-hover:translate-y-0 small:group-hover:opacity-100"
    >
      {state === "added" ? (
        <span aria-live="polite">
          ✓<span className="hidden small:inline"> {t("store.quickAdded")}</span>
        </span>
      ) : state === "adding" ? (
        "···"
      ) : (
        <>
          {/* mobile : pastille « + » discrète (l'image reste lisible) ;
              desktop : barre pleine largeur au survol (LV) */}
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="h-4 w-4 small:hidden"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M8 2.5v11M2.5 8h11" />
          </svg>
          <span className="hidden small:inline">{t("store.quickAdd")}</span>
        </>
      )}
    </button>
  )
}

export default QuickAdd
