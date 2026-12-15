"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { listProducts } from "@lib/data/products"
import { isVariantInStock } from "@lib/util/inventory"
import { HttpTypes } from "@medusajs/types"

/**
 * Wishlist ↔ compte client : `customer.metadata.wishlist` = liste de handles.
 * Lecture TOUJOURS sans cache (no-store) — la metadata du client mise en
 * cache par `retrieveCustomer` ne sert jamais de base d'écriture.
 */

const HANDLE_RE = /^[a-z0-9][a-z0-9-]{0,199}$/i
const MAX = 100

const clean = (v: unknown): string[] =>
  Array.isArray(v)
    ? Array.from(new Set(v.filter((h): h is string => typeof h === "string" && HANDLE_RE.test(h)))).slice(0, MAX)
    : []

type Me = { id: string; metadata: Record<string, unknown> | null }

async function fetchMe(): Promise<{ me: Me; headers: Record<string, string> } | null> {
  const headers = (await getAuthHeaders()) as Record<string, string>
  if (!("authorization" in headers)) return null
  try {
    const { customer } = await sdk.client.fetch<{ customer: Me }>(`/store/customers/me`, {
      method: "GET",
      query: { fields: "id,metadata" },
      headers,
      cache: "no-store",
    })
    return customer ? { me: customer, headers } : null
  } catch {
    return null
  }
}

async function saveHandles(me: Me, headers: Record<string, string>, handles: string[]) {
  await sdk.store.customer.update(
    { metadata: { ...(me.metadata ?? {}), wishlist: handles } },
    { fields: "id" },
    headers
  )
}

export type WishlistSyncResult =
  | { loggedIn: false }
  | { loggedIn: true; handles: string[] }

/**
 * Fusion à 3 voies local ↔ compte.
 *  - `local` : liste du navigateur (plus récent d'abord) ;
 *  - `base`  : liste du compte lors du dernier alignement de CE navigateur
 *    (null = jamais aligné → simple union, cas de la première connexion).
 * Ajouts locaux (local − base) ajoutés au compte, retraits locaux
 * (base − local) retirés ; tout ce qui a été ajouté ailleurs est conservé.
 */
export async function syncAccountWishlist(input: {
  local: string[]
  base: string[] | null
}): Promise<WishlistSyncResult> {
  const ctx = await fetchMe()
  if (!ctx) return { loggedIn: false }
  const local = clean(input.local)
  const account = clean(ctx.me.metadata?.wishlist)
  const base = input.base === null ? null : clean(input.base)

  let merged: string[]
  if (base === null) {
    merged = Array.from(new Set([...local, ...account]))
  } else {
    const added = local.filter((h) => !base.includes(h))
    const removed = new Set(base.filter((h) => !local.includes(h)))
    // retiré sur un autre appareil = connu de la base mais absent du compte
    const removedElsewhere = new Set(base.filter((h) => !account.includes(h)))
    merged = Array.from(new Set([...local, ...account])).filter(
      (h) => !removed.has(h) && (added.includes(h) || !removedElsewhere.has(h))
    )
  }
  merged = merged.slice(0, MAX)

  if (merged.join(",") !== account.join(",")) {
    try {
      await saveHandles(ctx.me, ctx.headers, merged)
    } catch {
      // compte injoignable : la liste locale reste la référence
      return { loggedIn: true, handles: merged }
    }
  }
  return { loggedIn: true, handles: merged }
}

export type WishlistProduct = {
  handle: string
  title: string
  thumbnail: string | null
  /** 1re variante disponible (null = indisponible) */
  variantId: string | null
  variantTitle: string | null
  /** prix (unités majeures) — usage analytics uniquement, jamais affiché */
  price: number | null
  currency: string | null
}

/** Cartes produit d'une liste de handles (ordre de la liste conservé). */
export async function getWishlistProducts(
  handles: string[],
  countryCode: string
): Promise<WishlistProduct[]> {
  const list = clean(handles)
  if (!list.length) return []
  const {
    response: { products },
  } = await listProducts({
    countryCode,
    queryParams: { handle: list, limit: list.length },
  }).catch(() => ({ response: { products: [] as HttpTypes.StoreProduct[] } }))

  const byHandle = new Map(products.map((p) => [p.handle, p]))
  return list.flatMap((handle) => {
    const p = byHandle.get(handle)
    if (!p) return []
    const v = p.variants?.find(isVariantInStock) ?? null
    const priced = v ?? p.variants?.[0]
    return [
      {
        handle,
        title: p.title ?? handle,
        thumbnail: p.thumbnail || p.images?.[0]?.url || null,
        variantId: v?.id ?? null,
        variantTitle: v?.title ?? null,
        price: priced?.calculated_price?.calculated_amount ?? null,
        currency: priced?.calculated_price?.currency_code ?? null,
      },
    ]
  })
}
