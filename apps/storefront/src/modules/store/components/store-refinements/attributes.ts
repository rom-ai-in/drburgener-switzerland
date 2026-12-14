import { PRODUCT_INDEX_NAME, priceAttribute } from "@lib/search-client"

export const OPTION_VALUES_ATTRIBUTE = "option_values"
export const CATEGORY_ATTRIBUTE = "category"
// The index calls the product's tags "labels".
export const LABELS_ATTRIBUTE = "labels"

// Les libellés de tri sont des CLÉS i18n — traduits dans SortButtons via useT().
export const getSortOptions = (currencyCode: string) => {
  const minPrice = priceAttribute("min_price", currencyCode)

  return [
    { value: PRODUCT_INDEX_NAME, label: "store.sort.relevance" },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/created_at:desc`,
      label: "store.sort.newest",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/${minPrice}:asc`,
      label: "store.sort.priceAsc",
    },
    {
      value: `${PRODUCT_INDEX_NAME}/sort/${minPrice}:desc`,
      label: "store.sort.priceDesc",
    },
    { value: `${PRODUCT_INDEX_NAME}/sort/title:asc`, label: "store.sort.titleAsc" },
    { value: `${PRODUCT_INDEX_NAME}/sort/title:desc`, label: "store.sort.titleDesc" },
  ]
}
