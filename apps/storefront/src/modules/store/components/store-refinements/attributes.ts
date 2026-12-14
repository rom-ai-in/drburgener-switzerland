import { PRODUCT_INDEX_NAME } from "@lib/search-client"

export const OPTION_VALUES_ATTRIBUTE = "option_values"
export const CATEGORY_ATTRIBUTE = "category"
// The index calls the product's tags "labels".
export const LABELS_ATTRIBUTE = "labels"

// Tri maison — disposition PLP LV : sélection de la maison, nouveautés,
// prix croissant/décroissant, alphabétique.
export const getSortOptions = (currencyCode: string) => {
  return [
    { value: PRODUCT_INDEX_NAME, label: "store.sort.relevance" },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/created_at:desc`,
      label: "store.sort.newest",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/min_price_${currencyCode}:asc`,
      label: "store.sort.priceAsc",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/min_price_${currencyCode}:desc`,
      label: "store.sort.priceDesc",
    },
    { value: `${PRODUCT_INDEX_NAME}/sort/title:asc`, label: "store.sort.titleAsc" },
  ]
}
