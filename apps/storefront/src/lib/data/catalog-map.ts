import "server-only"

import { listCategories } from "@lib/data/categories"
import { HttpTypes } from "@medusajs/types"

export type CatalogCategory = {
  id: string
  handle: string
  name: string
  count: number
  productIds: string[]
  thumbnail: string | null
}

/**
 * Carte catégorie → {compte, visuel, produits} en UN appel (mis en cache par
 * Next) : sert les tuiles de navigation et les recommandations sans requête
 * par catégorie.
 */
export async function getCatalogMap(): Promise<Map<string, CatalogCategory>> {
  const categories = await listCategories({ limit: 200 }).catch(
    () => [] as HttpTypes.StoreProductCategory[]
  )
  const map = new Map<string, CatalogCategory>()
  for (const c of categories) {
    const products = (c.products ?? []) as (HttpTypes.StoreProduct & { thumbnail?: string | null })[]
    map.set(c.handle, {
      id: c.id,
      handle: c.handle,
      name: c.name,
      count: products.length,
      productIds: products.map((p) => p.id),
      thumbnail: products.find((p) => p.thumbnail)?.thumbnail ?? null,
    })
  }
  return map
}
