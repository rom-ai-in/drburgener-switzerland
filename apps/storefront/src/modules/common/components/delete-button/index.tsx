"use client"

import { deleteLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { Spinner, Trash } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { useState } from "react"
import { track, type AnalyticsItem } from "@lib/analytics/track"

/**
 * Retrait d'une ligne : lien texte capitales (registre maison), icône seule
 * quand aucun libellé n'est fourni. Cible tactile ≥ 32 px.
 */
const DeleteButton = ({
  id,
  children,
  className,
  "data-testid": dataTestid,
  analyticsItem,
  currency,
}: {
  id: string
  /** article GA4 (remove_from_cart) — optionnel */
  analyticsItem?: AnalyticsItem
  currency?: string
  children?: React.ReactNode
  className?: string
  "data-testid"?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (id: string) => {
    setIsDeleting(true)
    await deleteLineItem(id)
      .then(() => {
        if (analyticsItem) {
          track("remove_from_cart", {
            currency: currency?.toUpperCase(),
            value:
              typeof analyticsItem.price === "number"
                ? analyticsItem.price * (analyticsItem.quantity ?? 1)
                : undefined,
            items: [analyticsItem],
          })
        }
        notifyCartUpdated()
      })
      .catch((_err) => {
        setIsDeleting(false)
      })
  }

  return (
    <button
      type="button"
      className={clx(
        "inline-flex min-h-[32px] items-center gap-x-1.5 t-label underline-offset-4 transition-colors duration-200 hover:text-gold-deep hover:underline disabled:opacity-40",
        className
      )}
      onClick={() => handleDelete(id)}
      disabled={isDeleting}
      data-testid={dataTestid}
    >
      {isDeleting ? (
        <Spinner className="h-3.5 w-3.5 animate-spin" />
      ) : (
        !children && <Trash className="h-4 w-4" />
      )}
      {children && <span>{children}</span>}
    </button>
  )
}

export default DeleteButton
