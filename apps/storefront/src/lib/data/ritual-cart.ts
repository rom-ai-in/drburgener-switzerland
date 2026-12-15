"use server"

import { HttpTypes } from "@medusajs/types"

import { addToCart, retrieveCart } from "@lib/data/cart"
import { listProducts } from "@lib/data/products"
import { isVariantInStock } from "@lib/util/inventory"

const HANDLE_RE = /^[a-z0-9][a-z0-9-]{0,199}$/i

export type RitualCartItem = {
  handle: string
  title: string
  variant: string | null
  price: number | null
}

export type RitualCartResult =
  | {
      ok: true
      added: RitualCartItem[]
      /** déjà présents dans le panier (non dupliqués) */
      alreadyInCart: string[]
      /** introuvables, épuisés ou refusés par le panier */
      unavailable: string[]
      currency: string | null
    }
  | { ok: false; error: string }

/**
 * « Ajouter le rituel complet au panier » (La Prairie) : un clic ajoute
 * chaque soin du rituel — 1re variante disponible, quantité 1. Les handles
 * en double, les soins déjà au panier et les indisponibles sont ignorés.
 * Ajouts séquentiels via addToCart (même panier, mêmes invalidations de
 * cache que l'ajout unitaire).
 */
export async function addRitualToCart(
  handles: string[],
  countryCode: string
): Promise<RitualCartResult> {
  const list = Array.from(
    new Set((handles ?? []).filter((h) => typeof h === "string" && HANDLE_RE.test(h)))
  ).slice(0, 20)
  if (!list.length) return { ok: false, error: "empty" }

  try {
    const [{ response }, cart] = await Promise.all([
      listProducts({ countryCode, queryParams: { handle: list, limit: list.length } }),
      retrieveCart(undefined, "id,*items").catch(() => null),
    ])
    const byHandle = new Map(
      response.products.map((p: HttpTypes.StoreProduct) => [p.handle, p])
    )
    const inCart = new Set(
      (cart?.items ?? []).map((i) => i.variant_id).filter(Boolean) as string[]
    )

    const added: RitualCartItem[] = []
    const alreadyInCart: string[] = []
    const unavailable: string[] = []
    let currency: string | null = null

    for (const handle of list) {
      const product = byHandle.get(handle)
      const variant = product?.variants?.find(isVariantInStock)
      if (!product || !variant?.id) {
        unavailable.push(handle)
        continue
      }
      if (product.variants?.some((v) => v.id && inCart.has(v.id))) {
        alreadyInCart.push(handle)
        continue
      }
      try {
        await addToCart({ variantId: variant.id, quantity: 1, countryCode })
        inCart.add(variant.id)
        currency ??= variant.calculated_price?.currency_code ?? null
        added.push({
          handle,
          title: product.title ?? handle,
          variant: variant.title ?? null,
          price: variant.calculated_price?.calculated_amount ?? null,
        })
      } catch {
        unavailable.push(handle)
      }
    }

    return { ok: true, added, alreadyInCart, unavailable, currency }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "error" }
  }
}
