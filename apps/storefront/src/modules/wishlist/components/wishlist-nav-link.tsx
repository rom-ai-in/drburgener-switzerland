"use client"

import { useEffect, useState } from "react"

import { useT } from "@lib/i18n"
import { useWishlist } from "@lib/wishlist/store"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HeartIcon } from "./wishlist-heart"
import WishlistSync from "./wishlist-sync"
import WishlistToast from "./wishlist-toast"

/**
 * Accès wishlist de l'en-tête : cœur fin + pastille de comptage (rien
 * tant que la liste est vide), cible 44 px. Monte aussi la synchronisation
 * compte et le toast (une seule instance, présente sur toutes les pages).
 */
export default function WishlistNavLink() {
  const t = useT()
  const list = useWishlist()
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  const count = hydrated ? list.length : 0

  return (
    <>
      <LocalizedClientLink
        href="/wishlist"
        data-testid="nav-wishlist-link"
        aria-label={
          count
            ? `${t("wishlist.title")} (${t("wishlist.count", { count })})`
            : t("wishlist.title")
        }
        className="relative flex h-11 w-9 items-center justify-center text-ink-soft transition-colors duration-200 hover:text-ink small:w-8"
      >
        <HeartIcon className="h-[18px] w-[18px]" filled={false} />
        {count > 0 && (
          <span
            aria-hidden
            data-testid="nav-wishlist-count"
            className="absolute right-0 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-noir px-1 text-2xs font-medium leading-none text-ivory-paper"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </LocalizedClientLink>
      <WishlistSync onAuth={setLoggedIn} />
      <WishlistToast loggedIn={loggedIn} />
    </>
  )
}
