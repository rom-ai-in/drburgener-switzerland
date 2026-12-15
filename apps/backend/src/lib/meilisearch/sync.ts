import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { loadPricing, PRICE_CURRENCIES } from "../../search/helpers/pricing"
import {
  DESCRIPTION_LOCALES,
  MEILI_PRODUCT_INDEX,
  PRODUCT_INDEX_SETTINGS,
} from "./settings"

/**
 * Synchronisation catalogue → Meilisearch (API REST officielle, fetch nu :
 * le client JS est ESM-only et le backend Medusa est compilé en CommonJS).
 */

const host = () => (process.env.MEILI_HOST || "").replace(/\/$/, "")
const key = () => process.env.MEILI_ADMIN_KEY || process.env.MEILI_MASTER_KEY || ""

export const meiliEnabled = () => Boolean(host() && key())

async function meili<T = any>(
  method: string,
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${host()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key()}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  if (!res.ok && res.status !== 404) {
    throw new Error(`Meilisearch ${method} ${path} → ${res.status} ${text.slice(0, 300)}`)
  }
  return (text ? JSON.parse(text) : null) as T
}

/** Attend la fin d'une tâche asynchrone Meilisearch (embeddings inclus). */
async function waitTask(taskUid: number, timeoutMs = 300_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const task = await meili<{ status: string; error?: { message: string } }>(
      "GET",
      `/tasks/${taskUid}`
    )
    if (task.status === "succeeded") return task
    if (task.status === "failed" || task.status === "canceled") {
      throw new Error(`Meilisearch task ${taskUid} ${task.status}: ${task.error?.message}`)
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`Meilisearch task ${taskUid} timeout`)
}

type ProductRow = {
  id: string
  handle: string | null
  title: string | null
  description: string | null
  thumbnail: string | null
  categories?: ({ handle?: string | null; name?: string | null } | null)[] | null
}

export type MeiliProductDocument = {
  id: string
  handle: string | null
  title: string | null
  thumbnail: string | null
  category_handles: string[]
  category_names: string[]
  /** prix du variant le moins cher, par devise : { chf: {amount, original} } */
  prices: Record<string, { amount: number; original: number }>
} & Record<`description_${string}`, string | null>

/** Documents de tous les produits publiés (le catalogue tient en un lot). */
export async function buildProductDocuments(
  container: MedusaContainer
): Promise<MeiliProductDocument[]> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const pg = container.resolve(ContainerRegistrationKeys.PG_CONNECTION)

  const { data } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "handle",
      "title",
      "description",
      "thumbnail",
      "categories.handle",
      "categories.name",
    ],
    filters: { status: "published" },
  })
  const rows = data as ProductRow[]
  const ids = rows.map((r) => r.id)
  if (!ids.length) return []

  // Traductions de contenu (module Translation) : descriptions par locale.
  const translations: { reference_id: string; locale_code: string; description: string | null }[] =
    await pg("translation")
      .select(
        "reference_id",
        "locale_code",
        pg.raw("translations->>'description' as description")
      )
      .where({ reference: "product" })
      .whereNull("deleted_at")
      .whereIn("reference_id", ids)
  const byProduct = new Map<string, Record<string, string>>()
  for (const t of translations) {
    if (!t.description) continue
    const code = t.locale_code.split("-")[0].toLowerCase()
    if (!(code in DESCRIPTION_LOCALES)) continue
    const entry = byProduct.get(t.reference_id) ?? {}
    entry[code] = t.description
    byProduct.set(t.reference_id, entry)
  }

  const pricing = await loadPricing(ids, { container: { query } } as any)

  return rows.map((row) => {
    const prices: MeiliProductDocument["prices"] = {}
    for (const currency of PRICE_CURRENCIES) {
      let best: { amount: number; original: number } | undefined
      for (const variant of pricing.get(row.id)?.[currency] ?? []) {
        const amount = variant?.calculated_price?.calculated_amount
        if (typeof amount !== "number") continue
        const original = variant?.calculated_price?.original_amount
        if (!best || amount < best.amount) {
          best = { amount, original: typeof original === "number" ? original : amount }
        }
      }
      if (best) prices[currency] = best
    }

    const localized = byProduct.get(row.id) ?? {}
    const descriptions = Object.fromEntries(
      Object.keys(DESCRIPTION_LOCALES).map((code) => [
        `description_${code}`,
        code === "en" ? row.description ?? null : localized[code] ?? null,
      ])
    )
    const categories = (row.categories ?? []).filter(Boolean) as {
      handle?: string | null
      name?: string | null
    }[]

    return {
      id: row.id,
      handle: row.handle,
      title: row.title,
      thumbnail: row.thumbnail,
      category_handles: categories.map((c) => c.handle).filter(Boolean) as string[],
      category_names: categories.map((c) => c.name).filter(Boolean) as string[],
      prices,
      ...descriptions,
    } as MeiliProductDocument
  })
}

/** Crée l'index et applique les réglages (idempotent : Meilisearch diff). */
export async function ensureProductIndex() {
  const existing = await meili<{ uid?: string }>("GET", `/indexes/${MEILI_PRODUCT_INDEX}`)
  if (!existing?.uid) {
    const created = await meili<{ taskUid: number }>("POST", "/indexes", {
      uid: MEILI_PRODUCT_INDEX,
      primaryKey: "id",
    })
    await waitTask(created.taskUid)
  }
  const settings = await meili<{ taskUid: number }>(
    "PATCH",
    `/indexes/${MEILI_PRODUCT_INDEX}/settings`,
    PRODUCT_INDEX_SETTINGS
  )
  await waitTask(settings.taskUid)
}

/**
 * Réindexation complète : upsert de tous les produits publiés puis
 * suppression des documents qui ne le sont plus (dépubliés, supprimés).
 * Meilisearch ne recalcule l'embedding que si le texte du template change.
 */
export async function reindexProducts(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (!meiliEnabled()) {
    logger.warn("[meilisearch] MEILI_HOST / MEILI_ADMIN_KEY absents — sync ignorée")
    return { indexed: 0, removed: 0 }
  }
  const started = Date.now()
  await ensureProductIndex()

  const documents = await buildProductDocuments(container)
  if (documents.length) {
    const upsert = await meili<{ taskUid: number }>(
      "PUT",
      `/indexes/${MEILI_PRODUCT_INDEX}/documents`,
      documents
    )
    await waitTask(upsert.taskUid)
  }

  const keep = new Set(documents.map((d) => d.id))
  const stale: string[] = []
  for (let offset = 0; ; offset += 1000) {
    const page = await meili<{ results: { id: string }[]; total: number }>(
      "GET",
      `/indexes/${MEILI_PRODUCT_INDEX}/documents?fields=id&limit=1000&offset=${offset}`
    )
    stale.push(...page.results.map((d) => d.id).filter((id) => !keep.has(id)))
    if (offset + 1000 >= page.total) break
  }
  if (stale.length) {
    const del = await meili<{ taskUid: number }>(
      "POST",
      `/indexes/${MEILI_PRODUCT_INDEX}/documents/delete-batch`,
      stale
    )
    await waitTask(del.taskUid)
  }

  logger.info(
    `[meilisearch] ${documents.length} produits indexés, ${stale.length} retirés (${Date.now() - started} ms)`
  )
  return { indexed: documents.length, removed: stale.length }
}
