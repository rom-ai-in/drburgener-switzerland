import { HttpTypes } from "@medusajs/types"

/**
 * Tri produit côté serveur (pages catégorie / collection).
 *
 * JAMAIS de tri par prix — exclusion explicite Romain (déc 2026,
 * « jamais sur un site de luxe »). Le type SortOptions vit ici :
 * l'ancien `refinement-list/sort-products` est déprécié (orphelin,
 * plus aucun import).
 */
export type SortOptions = "created_at"

export function sortProducts(
  products: HttpTypes.StoreProduct[],
  sortBy?: SortOptions
): HttpTypes.StoreProduct[] {
  const sortedProducts = [...products]

  if (sortBy === "created_at") {
    sortedProducts.sort((a, b) => {
      return (
        new Date(b.created_at!).getTime() -
        new Date(a.created_at!).getTime()
      )
    })
  }

  return sortedProducts
}