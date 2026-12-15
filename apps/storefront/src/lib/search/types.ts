/** Contrat de GET /api/search (overlay de recherche instantanée). */
export type InstantSearchHit = {
  id: string
  handle: string
  title: string
  thumbnail: string | null
  price: string | null
  originalPrice: string | null
}

export type InstantSearchResponse = {
  query: string
  total: number
  hits: InstantSearchHit[]
  categories: { handle: string; count: number }[]
}
