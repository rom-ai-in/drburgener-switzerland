import { NextRequest, NextResponse } from "next/server"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { resolveLocale } from "@lib/i18n/server"
import { normalizeQuery, searchCatalog } from "@lib/search/catalog-search"
import { getProductPrice } from "@lib/util/get-product-price"
import { convertToLocale } from "@lib/util/money"
import type { InstantSearchResponse } from "@lib/search/types"

/**
 * Recherche instantanée de l'overlay du header.
 * GET /api/search?q=…&cc=ch[&limit=8]  — sans `q` : sélection de la Maison.
 */

/** Sélection affichée avant la saisie (« Les incontournables »). */
const FEATURED_HANDLES = [
  "the-grand-cru-gold-face-serum",
  "rose-de-caroline-face-cream-2",
  "the-green-caviar-face-cream",
  "diamond-glow-serum",
]

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const query = normalizeQuery(params.get("q"))
  const countryCode = (params.get("cc") || "ch").toLowerCase().slice(0, 2)
  const limit = Math.min(Math.max(Number(params.get("limit")) || 8, 1), 24)

  const region = await getRegion(countryCode)
  const currency = region?.currency_code?.toLowerCase() ?? "chf"

  if (!query) {
    const { response } = await listProducts({
      countryCode,
      queryParams: { handle: FEATURED_HANDLES, limit: FEATURED_HANDLES.length },
    }).catch(() => ({ response: { products: [], count: 0 } }))
    const hits = FEATURED_HANDLES.map((handle) =>
      response.products.find((p) => p.handle === handle)
    )
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((product) => {
        const { cheapestPrice } = getProductPrice({ product })
        return {
          id: product.id,
          handle: product.handle!,
          title: product.title ?? "",
          thumbnail: product.thumbnail ?? null,
          price: cheapestPrice?.calculated_price ?? null,
          originalPrice:
            cheapestPrice?.price_type === "sale" ? cheapestPrice.original_price : null,
        }
      })
    return json({ query, total: hits.length, hits, categories: [] })
  }

  const locale = await resolveLocale()
  const result = await searchCatalog(query, locale)

  if (!result) {
    // Moteur indisponible : recherche Medusa (titres/descriptions) en secours.
    const { response } = await listProducts({
      countryCode,
      queryParams: { q: query, limit },
    }).catch(() => ({ response: { products: [], count: 0 } }))
    return json({
      query,
      total: response.count,
      categories: [],
      hits: response.products.map((product) => {
        const { cheapestPrice } = getProductPrice({ product })
        return {
          id: product.id,
          handle: product.handle!,
          title: product.title ?? "",
          thumbnail: product.thumbnail ?? null,
          price: cheapestPrice?.calculated_price ?? null,
          originalPrice:
            cheapestPrice?.price_type === "sale" ? cheapestPrice.original_price : null,
        }
      }),
    })
  }

  const format = (amount?: number) =>
    typeof amount === "number"
      ? convertToLocale({ amount, currency_code: currency })
      : null

  return json({
    query: result.query,
    total: result.hits.length,
    categories: result.categories.slice(0, 6),
    hits: result.hits.slice(0, limit).map((hit) => {
      const price = hit.prices?.[currency]
      return {
        id: hit.id,
        handle: hit.handle,
        title: hit.title,
        thumbnail: hit.thumbnail,
        price: format(price?.amount),
        originalPrice:
          price && price.original > price.amount ? format(price.original) : null,
      }
    }),
  })
}

const json = (body: InstantSearchResponse) =>
  NextResponse.json(body, {
    headers: { "Cache-Control": "private, max-age=30" },
  })
