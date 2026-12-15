"use client"

import { MouseEvent } from "react"

import { track } from "@lib/analytics/track"
import { useT } from "@lib/i18n"
import { typo } from "@lib/util/typography"
import {
  announceWishlist,
  toggleWishlist,
  useWishlist,
} from "@lib/wishlist/store"
import { clx } from "@modules/common/components/ui"

export function HeartIcon({
  filled,
  className,
}: {
  filled?: boolean
  className?: string
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1}
      strokeLinejoin="round"
    >
      <path d="M12 20.25s-7.5-4.55-7.5-10.1A4.15 4.15 0 0 1 8.65 6c1.4 0 2.6.7 3.35 1.85C12.75 6.7 13.95 6 15.35 6a4.15 4.15 0 0 1 4.15 4.15c0 5.55-7.5 10.1-7.5 10.1Z" />
    </svg>
  )
}

/**
 * Cœur wishlist (langage LV) : contour fin 1 px au repos, plein noir une
 * fois enregistré. Cible tactile 44 px ; ne déclenche jamais le lien de la
 * carte (preventDefault + stopPropagation). Annonce un toast à l'ajout et
 * pousse `add_to_wishlist` dans le dataLayer.
 */
export default function WishlistHeart({
  handle,
  title,
  variant = "card",
  className,
  analytics,
}: {
  handle: string
  title: string
  /** card = posé sur l'image (coin haut, côté fin) ; inline = à côté d'un bouton */
  variant?: "card" | "inline"
  className?: string
  analytics?: { price?: number | null; currency?: string | null; listName?: string }
}) {
  const t = useT()
  const list = useWishlist()
  const active = list.some((e) => e.handle === handle)
  const name = typo(title) || title

  const onClick = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const added = toggleWishlist(handle)
    announceWishlist({ name, added })
    if (added) {
      track("add_to_wishlist", {
        currency: analytics?.currency ?? undefined,
        items: [
          {
            item_id: handle,
            item_name: title,
            price: analytics?.price ?? undefined,
            item_list_name: analytics?.listName,
            quantity: 1,
          },
        ],
      })
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={t(active ? "wishlist.remove" : "wishlist.add", { name })}
      title={t(active ? "wishlist.remove" : "wishlist.add", { name })}
      data-testid="wishlist-heart"
      data-active={active}
      className={clx(
        "flex shrink-0 items-center justify-center text-ink transition-colors duration-200 hover:text-ink-soft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-soft",
        variant === "card"
          ? "absolute end-0 top-0 z-raised h-11 w-11"
          : "h-12 w-12 border border-hairline bg-ivory-paper hover:border-ink",
        className
      )}
    >
      <HeartIcon
        filled={active}
        className={clx(
          "transition-transform duration-300 ease-luxury",
          variant === "card" ? "h-[18px] w-[18px]" : "h-5 w-5",
          active && "scale-105"
        )}
      />
    </button>
  )
}
