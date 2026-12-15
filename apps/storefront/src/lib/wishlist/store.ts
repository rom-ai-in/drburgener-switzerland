/**
 * Wishlist (favoris) — magasin client minimal, sans dépendance.
 *
 *  - Stockage : localStorage `drb_wishlist` = [{ handle, addedAt }] (plus
 *    récent d'abord). Fonctionne sans compte.
 *  - `drb_wishlist_synced` = liste de handles telle que connue du compte au
 *    dernier alignement (base de la fusion à 3 voies, voir actions.ts).
 *  - Synchronisation entre onglets : événement `storage` ; dans l'onglet
 *    courant : événement `drb:wishlist`.
 *  - Lecture via `useWishlist()` (useSyncExternalStore, liste vide au SSR
 *    → aucun écart d'hydratation).
 */
import { useSyncExternalStore } from "react"

export type WishlistEntry = { handle: string; addedAt: string }

export const WISHLIST_KEY = "drb_wishlist"
export const WISHLIST_SYNCED_KEY = "drb_wishlist_synced"
export const WISHLIST_EVENT = "drb:wishlist"
export const WISHLIST_TOAST_EVENT = "drb:wishlist-toast"
export const WISHLIST_MAX = 100

export type WishlistToastDetail = { name: string; added: boolean }

const HANDLE_RE = /^[a-z0-9][a-z0-9-]{0,199}$/i

export const isHandle = (h: unknown): h is string =>
  typeof h === "string" && HANDLE_RE.test(h)

const EMPTY: WishlistEntry[] = []
let cachedRaw: string | null | undefined
let cached: WishlistEntry[] = EMPTY

function parse(raw: string | null): WishlistEntry[] {
  if (!raw) return EMPTY
  try {
    const v = JSON.parse(raw)
    if (!Array.isArray(v)) return EMPTY
    const seen = new Set<string>()
    const out: WishlistEntry[] = []
    for (const e of v) {
      const handle = typeof e === "string" ? e : e?.handle
      if (!isHandle(handle) || seen.has(handle)) continue
      seen.add(handle)
      out.push({ handle, addedAt: String(e?.addedAt ?? "") })
    }
    return out.slice(0, WISHLIST_MAX)
  } catch {
    return EMPTY
  }
}

/** Liste courante (référence stable tant que le stockage n'a pas changé). */
export function readWishlist(): WishlistEntry[] {
  if (typeof window === "undefined") return EMPTY
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(WISHLIST_KEY)
  } catch {
    return cached
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cached = parse(raw)
  }
  return cached
}

export const wishlistHandles = (list: WishlistEntry[] = readWishlist()) =>
  list.map((e) => e.handle)

/** Remplace la liste (source = action utilisateur ou synchronisation compte). */
export function writeWishlist(list: WishlistEntry[], opts: { silent?: boolean } = {}) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(list.slice(0, WISHLIST_MAX)))
  } catch {
    /* stockage plein / navigation privée : la session garde l'état en mémoire */
  }
  window.dispatchEvent(
    new CustomEvent(WISHLIST_EVENT, { detail: { source: opts.silent ? "sync" : "user" } })
  )
}

export function isInWishlist(handle: string): boolean {
  return readWishlist().some((e) => e.handle === handle)
}

export function addToWishlist(handles: string | string[]) {
  const list = readWishlist()
  const have = new Set(list.map((e) => e.handle))
  const now = new Date().toISOString()
  const fresh = ([] as string[])
    .concat(handles)
    .filter((h) => isHandle(h) && !have.has(h))
    .filter((h, i, a) => a.indexOf(h) === i)
    .map((handle) => ({ handle, addedAt: now }))
  if (!fresh.length) return 0
  writeWishlist([...fresh, ...list])
  return fresh.length
}

export function removeFromWishlist(handle: string) {
  const list = readWishlist()
  if (!list.some((e) => e.handle === handle)) return
  writeWishlist(list.filter((e) => e.handle !== handle))
}

/** Bascule ; renvoie true si l'article est désormais dans la wishlist. */
export function toggleWishlist(handle: string): boolean {
  if (isInWishlist(handle)) {
    removeFromWishlist(handle)
    return false
  }
  addToWishlist(handle)
  return true
}

export function readSyncedBase(): string[] | null {
  if (typeof window === "undefined") return null
  try {
    const v = JSON.parse(window.localStorage.getItem(WISHLIST_SYNCED_KEY) || "null")
    return Array.isArray(v) ? v.filter(isHandle) : null
  } catch {
    return null
  }
}

export function writeSyncedBase(handles: string[] | null) {
  try {
    if (handles === null) window.localStorage.removeItem(WISHLIST_SYNCED_KEY)
    else window.localStorage.setItem(WISHLIST_SYNCED_KEY, JSON.stringify(handles))
  } catch {}
}

export function subscribeWishlist(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {}
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === WISHLIST_KEY) onChange()
  }
  window.addEventListener(WISHLIST_EVENT, onChange)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(WISHLIST_EVENT, onChange)
    window.removeEventListener("storage", onStorage)
  }
}

/** Annonce visuelle (toast) d'un ajout/retrait — rendu par WishlistToast. */
export function announceWishlist(detail: WishlistToastDetail) {
  window.dispatchEvent(new CustomEvent<WishlistToastDetail>(WISHLIST_TOAST_EVENT, { detail }))
}

const serverSnapshot = () => EMPTY

/** Hook React : liste courante, mise à jour en direct (onglets compris). */
export function useWishlist(): WishlistEntry[] {
  return useSyncExternalStore(subscribeWishlist, readWishlist, serverSnapshot)
}

/** URL de partage `/[cc]/wishlist?items=a,b`. */
export function wishlistShareUrl(origin: string, countryCode: string, handles: string[]) {
  return `${origin}/${countryCode}/wishlist?items=${handles.map(encodeURIComponent).join(",")}`
}

/** Lit `?items=` (handles validés, dédoublonnés, 100 max). */
export function parseSharedItems(raw: string | null | undefined): string[] {
  if (!raw) return []
  return Array.from(
    new Set(
      decodeURIComponent(raw)
        .split(",")
        .map((s) => s.trim())
        .filter(isHandle)
    )
  ).slice(0, WISHLIST_MAX)
}
