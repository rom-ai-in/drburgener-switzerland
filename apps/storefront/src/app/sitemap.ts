import { sdk } from "@lib/config"
import { listRegions } from "@lib/data/regions"
import {
  DEFAULT_COUNTRY_CODE,
  getSiteOrigin,
  getDefaultCountryCode,
} from "@lib/util/site"
import type { MetadataRoute } from "next"
import { getEditorialSource } from "@lib/content/editorial"
import { spaSlug } from "@lib/content/editorial/spa-slug"

// Le sitemap est généré à la requête : le build ne doit JAMAIS appeler
// le backend (build de démo derrière tunnel Cloudflare = ETIMEDOUT au
// prerender → build raté). try/catch en second garde-fou : backend
// injoignable à la requête → sitemap statique au lieu d'un 500.
export const dynamic = "force-dynamic"

type Freq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>

// Static content pages (all verified to resolve under the default region)
const STATIC_PATHS: { path: string; changeFrequency: Freq; priority: number }[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/store", changeFrequency: "weekly", priority: 0.9 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/shipping", changeFrequency: "monthly", priority: 0.4 },
  { path: "/returns", changeFrequency: "monthly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/withdrawal", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal-notice", changeFrequency: "yearly", priority: 0.3 },
  { path: "/maison", changeFrequency: "monthly", priority: 0.6 },
  { path: "/rituals", changeFrequency: "monthly", priority: 0.7 },
  { path: "/journal", changeFrequency: "weekly", priority: 0.6 },
  { path: "/consultation", changeFrequency: "monthly", priority: 0.7 },
]

// Medusa demo / placeholder categories — not part of the Dr Burgener catalog
const EXCLUDED_CATEGORY_HANDLES = ["shirts", "sweatshirts", "pants", "merch"]

const PAGE_SIZE = 200

type Page<T> = { items: T[]; count: number }

async function listAll<T>(fetchPage: (offset: number) => Promise<Page<T>>) {
  const all: T[] = []
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { items, count } = await fetchPage(offset)
    all.push(...items)
    if (offset + PAGE_SIZE >= count || !items.length) {
      return all
    }
  }
}

type Entry = { handle?: string | null; updated_at?: string | Date | null }

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const query = { fields: "handle,updated_at", limit: PAGE_SIZE }
  const origin = await getSiteOrigin()
  const now = new Date()

  // Pages éditoriales (slugs = contenu source anglais, identiques ×10 langues)
  const editorial = await getEditorialSource()
  const editorialPaths = (["maison", "rituals", "journal"] as const).flatMap(
    (g) =>
      Object.keys(editorial[g]).map((slug) => ({
        path: `/${g}/${slug}`,
        changeFrequency: "monthly" as Freq,
        priority: g === "rituals" ? 0.7 : 0.5,
      })),
  )
  // Pages spa partenaires (slugs calculés sur la liste anglaise, ×10 langues)
  const spaPaths = (editorial.maison.spas?.partners ?? []).map((p) => ({
    path: `/maison/spas/${spaSlug(p)}`,
    changeFrequency: "monthly" as Freq,
    priority: 0.4,
  }))

  const staticEntries = () =>
    [...STATIC_PATHS, ...editorialPaths, ...spaPaths].map((s) => ({
      url: `${origin}/${DEFAULT_COUNTRY_CODE}${s.path}`,
      lastModified: now,
      changeFrequency: s.changeFrequency,
      priority: s.priority,
    }))

  let regions: Awaited<ReturnType<typeof listRegions>>
  let products: Entry[]
  let categories: Entry[]
  let collections: Entry[]

  try {
    ;[regions, products, categories, collections] = await Promise.all([
      listRegions(),
      listAll<Entry>((offset) =>
        sdk.store.product
          .list({ ...query, offset })
          .then((res) => ({ items: res.products, count: res.count })),
      ),
      listAll<Entry>((offset) =>
        sdk.store.category
          .list({ ...query, offset })
          .then((res) => ({
            items: res.product_categories,
            count: res.count,
          })),
      ),
      listAll<Entry>((offset) =>
        sdk.store.collection
          .list({ ...query, offset })
          .then((res) => ({ items: res.collections, count: res.count })),
      ),
    ])
  } catch (error) {
    // Backend injoignable : servir les pages cœur plutôt qu'un 500.
    console.error(
      "[sitemap] backend injoignable — sitemap statique servie",
      error,
    )
    return staticEntries()
  }

  // Focus the sitemap on the primary market (default region) to avoid
  // fanning every product out across every eur country code.
  const countryCode = getDefaultCountryCode(regions) || DEFAULT_COUNTRY_CODE
  const base = `${origin}/${countryCode}`

  const toEntries = (
    prefix: string,
    items: Entry[],
    changeFrequency: Freq,
    priority: number,
  ) =>
    items
      .filter((item) => item.handle)
      .map((item) => ({
        url: `${base}/${prefix}/${item.handle}`,
        lastModified: item.updated_at ? new Date(item.updated_at) : now,
        changeFrequency,
        priority,
      }))

  const realCategories = categories.filter(
    (c) => !c.handle || !EXCLUDED_CATEGORY_HANDLES.includes(c.handle),
  )

  return [
    ...staticEntries(),
    ...toEntries("products", products, "weekly", 0.9),
    ...toEntries("categories", realCategories, "weekly", 0.8),
    ...toEntries("collections", collections, "weekly", 0.7),
  ]
}