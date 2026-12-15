"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"

/**
 * ID de la variante par défaut d'un produit (par handle) — utilisé par
 * l'ajout rapide du shop sans passer par la page produit.
 */
export async function getDefaultVariantId(
  handle: string
): Promise<string | null> {
  if (!handle) return null

  const { products } = await sdk.client.fetch<HttpTypes.StoreProductListResponse>(
    "/store/products",
    { query: { handle, fields: "*variants" } }
  )

  const variants = products?.[0]?.variants ?? []
  if (!variants.length) return null

  const inStock = variants.find(
    (v: HttpTypes.StoreProductVariant) =>
      (v.inventory_quantity ?? 0) > 0 || v.manage_inventory === false
  )
  return (inStock ?? variants[0]).id ?? null
}
