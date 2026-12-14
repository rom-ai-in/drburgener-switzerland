import { sdk } from "@lib/config"
import { listRegions } from "@lib/data/regions"
import { getSiteOrigin, getDefaultCountryCode } from "@lib/util/site"
import type { MetadataRoute } from "next"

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

  const [origin, regions, products, categories, collections] = await Promise.all([
    getSiteOrigin(),
    listRegions(),
    listAll<Entry>((offset) =>
      sdk.store.product
        .list({ ...query, offset })
        .then((res) => ({ items: res.products, count: res.count }))
    ),
    listAll<Entry>((offset) =>
      sdk.store.category
        .list({ ...query, offset })
        .then((res) => ({ items: res.product_categories, count: res.count }))
    ),
    listAll<Entry>((offset) =>
      sdk.store.collection
        .list({ ...query, offset })
        .then((res) => ({ items: res.collections, count: res.count }))
    ),
  ])

  // Focus the sitemap on the primary market (default region) to avoid
  // fanning every product out across every eur country code.
  const countryCode = getDefaultCountryCode(regions) || "ch"
  const base = `${origin}/${countryCode}`
  const now = new Date()

  const toEntries = (
    prefix: string,
    items: Entry[],
    changeFrequency: Freq,
    priority: number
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
    (c) => !c.handle || !EXCLUDED_CATEGORY_HANDLES.includes(c.handle)
  )

  return [
    ...STATIC_PATHS.map((s) => ({
      url: `${base}${s.path}`,
      lastModified: now,
      changeFrequency: s.changeFrequency,
      priority: s.priority,
    })),
    ...toEntries("products", products, "weekly", 0.9),
    ...toEntries("categories", realCategories, "weekly", 0.8),
    ...toEntries("collections", collections, "weekly", 0.7),
  ]
}