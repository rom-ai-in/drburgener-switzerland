"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { syncAccountWishlist } from "@lib/wishlist/actions"
import {
  readSyncedBase,
  readWishlist,
  WISHLIST_EVENT,
  wishlistHandles,
  writeSyncedBase,
  writeWishlist,
} from "@lib/wishlist/store"

/**
 * Synchronisation wishlist locale ↔ compte (customer.metadata.wishlist).
 *  - au premier affichage, puis à chaque passage par /account (connexion,
 *    déconnexion, inscription) : fusion à 3 voies côté serveur ;
 *  - une fois connecté : chaque modification locale est poussée (debounce).
 * Les requêtes sont sérialisées (une seule en vol, la suivante rejouée).
 */
export default function WishlistSync({
  onAuth,
}: {
  onAuth?: (loggedIn: boolean) => void
}) {
  const pathname = usePathname()
  const loggedIn = useRef<boolean | null>(null)
  const busy = useRef(false)
  const again = useRef(false)
  const timer = useRef<number>(0)
  const onAuthRef = useRef(onAuth)
  onAuthRef.current = onAuth

  const run = useRef(async () => {})
  run.current = async () => {
    if (busy.current) {
      again.current = true
      return
    }
    busy.current = true
    try {
      const sent = wishlistHandles()
      const res = await syncAccountWishlist({ local: sent, base: readSyncedBase() })
      if (!res.loggedIn) {
        // déconnecté : la prochaine connexion repart d'une union
        writeSyncedBase(null)
        loggedIn.current = false
        onAuthRef.current?.(false)
        return
      }
      loggedIn.current = true
      onAuthRef.current?.(true)
      writeSyncedBase(res.handles)
      const cur = readWishlist()
      // modifié pendant l'aller-retour : on ne l'écrase pas, on rejoue
      if (wishlistHandles(cur).join(",") !== sent.join(",")) {
        again.current = true
        return
      }
      if (res.handles.join(",") !== wishlistHandles(cur).join(",")) {
        const known = new Map(cur.map((e) => [e.handle, e]))
        const now = new Date().toISOString()
        writeWishlist(
          res.handles.map((h) => known.get(h) ?? { handle: h, addedAt: now }),
          { silent: true }
        )
      }
    } catch {
      /* hors ligne / backend en redémarrage : nouvelle tentative au prochain changement */
    } finally {
      busy.current = false
      if (again.current) {
        again.current = false
        void run.current()
      }
    }
  }

  // 1er affichage + passages par l'espace compte (connexion / déconnexion)
  const lastWasAccount = useRef<boolean | null>(null)
  useEffect(() => {
    const isAccount = /\/account(\/|$)/.test(pathname || "")
    if (lastWasAccount.current === null || isAccount || lastWasAccount.current) {
      void run.current()
    }
    lastWasAccount.current = isAccount
  }, [pathname])

  // modifications locales (cet onglet) → compte, si connecté
  useEffect(() => {
    const onChange = (e: Event) => {
      const source = (e as CustomEvent<{ source?: string }>).detail?.source
      if (source === "sync" || loggedIn.current === false) return
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void run.current(), 500)
    }
    window.addEventListener(WISHLIST_EVENT, onChange)
    return () => {
      window.removeEventListener(WISHLIST_EVENT, onChange)
      window.clearTimeout(timer.current)
    }
  }, [])

  return null
}
