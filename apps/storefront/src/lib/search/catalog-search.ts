import "server-only"

import { Meilisearch, type Hit } from "meilisearch"

/**
 * Recherche globale (overlay du header + page /search) sur Meilisearch.
 *
 * Trois branches dans UN aller-retour `multiSearch` :
 *  1. nom + catégories — préfixe sur le dernier mot (saisie en cours),
 *     tolérance aux fautes, synonymes métier (cernes ↔ eye…) ;
 *  2. descriptions dans la langue du visiteur (+ EN/FR) — « masque
 *     purifiant » trouve le masque à l'argile.
 *     Les deux branches texte écartent d'abord le mot le plus courant
 *     (`matchingStrategy: frequency`) : « crème solaire » → l'écran solaire,
 *     pas toutes les crèmes ;
 *  3. sémantique (embeddings multilingual-e5-small calculés par Meilisearch)
 *     — « quelque chose contre les rides », « sun protection », « Augenringe ».
 *
 * Fusion : score pondéré par branche ; un résultat sémantique n'est retenu que
 * s'il se détache du bruit de fond de la requête (médiane des similarités +
 * SEMANTIC_LIFT) — une requête absurde ne renvoie donc rien plutôt que des
 * produits au hasard.
 */

const INDEX = process.env.MEILI_PRODUCT_INDEX || "drb_products"
const MAX_CANDIDATES = 100
const TITLE_MIN = 0.3
const DESCRIPTION_MIN = 0.5
const DESCRIPTION_WEIGHT = 0.9
const SEMANTIC_LIFT = 0.018
const SEMANTIC_MAX = 12
const MULTI_ARM_BONUS = 0.02
/** top N sémantique qui départage les résultats texte (requête « dans le thème ») */
const SEMANTIC_CONFIRM_TOP = 5
const SEMANTIC_CONFIRM_BONUS = 0.05

export type CatalogHit = {
  id: string
  handle: string
  title: string
  thumbnail: string | null
  category_handles: string[]
  prices?: Record<string, { amount: number; original: number }>
}

export type CatalogSearchResult = {
  query: string
  hits: CatalogHit[]
  /** catégories des résultats, par nombre décroissant */
  categories: { handle: string; count: number }[]
}

/** Nombre de produits par catégorie dans tout l'index (cache 10 min). */
let sizesCache: { at: number; value: Map<string, number> } | null = null
async function categorySizes(meili: Meilisearch) {
  if (sizesCache && Date.now() - sizesCache.at < 600_000) return sizesCache.value
  try {
    const res = await meili.index(INDEX).search("", {
      limit: 0,
      facets: ["category_handles"],
    })
    const value = new Map(Object.entries(res.facetDistribution?.category_handles ?? {}))
    sizesCache = { at: Date.now(), value }
    return value
  } catch {
    return sizesCache?.value ?? new Map<string, number>()
  }
}

let client: Meilisearch | null = null
const getClient = () => {
  if (!process.env.MEILI_HOST || !process.env.MEILI_SEARCH_KEY) return null
  client ??= new Meilisearch({
    host: process.env.MEILI_HOST,
    apiKey: process.env.MEILI_SEARCH_KEY,
    timeout: 4000,
  })
  return client
}

// Petit cache mémoire (frappe → effacement → refrappe, page ↔ overlay).
const cache = new Map<string, { at: number; value: CatalogSearchResult }>()
const CACHE_TTL = 60_000
const CACHE_MAX = 300

const DESCRIPTION_LANGS = ["fr", "en", "de", "it", "es", "pt", "ar", "zh", "ja", "ko"]

export const normalizeQuery = (raw?: string | string[] | null) =>
  (Array.isArray(raw) ? raw[0] : raw ?? "").replace(/\s+/g, " ").trim().slice(0, 120)

/**
 * `null` = moteur indisponible (non configuré ou injoignable) : l'appelant
 * retombe sur la recherche Medusa.
 */
export async function searchCatalog(
  rawQuery: string,
  locale = "fr"
): Promise<CatalogSearchResult | null> {
  const query = normalizeQuery(rawQuery)
  if (!query) return { query, hits: [], categories: [] }

  const meili = getClient()
  if (!meili) return null

  const lang = locale.split("-")[0].toLowerCase()
  const descriptionAttrs = [
    ...new Set([
      `description_${DESCRIPTION_LANGS.includes(lang) ? lang : "en"}`,
      // anglais (langue source) + français (langue principale de la Maison)
      "description_en",
      "description_fr",
    ]),
  ]
  const cacheKey = `${lang}|${query.toLowerCase()}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.at < CACHE_TTL) return cached.value

  const retrieve = ["id", "handle", "title", "thumbnail", "category_handles", "prices"]
  const semantic = query.length >= 3

  let results
  try {
    ;({ results } = await meili.multiSearch({
      queries: [
        {
          indexUid: INDEX,
          q: query,
          attributesToSearchOn: ["title", "category_names"],
          matchingStrategy: "frequency",
          rankingScoreThreshold: TITLE_MIN,
          showRankingScore: true,
          limit: MAX_CANDIDATES,
          attributesToRetrieve: retrieve,
        },
        {
          indexUid: INDEX,
          q: query,
          attributesToSearchOn: descriptionAttrs,
          matchingStrategy: "frequency",
          rankingScoreThreshold: DESCRIPTION_MIN,
          showRankingScore: true,
          limit: MAX_CANDIDATES,
          attributesToRetrieve: retrieve,
        },
        ...(semantic
          ? [
              {
                indexUid: INDEX,
                // préfixe de requête attendu par la famille e5
                q: `query: ${query}`,
                hybrid: { embedder: "default", semanticRatio: 1 },
                showRankingScore: true,
                limit: MAX_CANDIDATES,
                attributesToRetrieve: retrieve,
              },
            ]
          : []),
      ],
    }))
  } catch (error) {
    console.error("[search] Meilisearch indisponible :", (error as Error).message)
    return null
  }

  const [titleArm, descriptionArm, semanticArm] = results as unknown as {
    hits: Hit<CatalogHit>[]
  }[]

  const docs = new Map<string, CatalogHit>()
  const scores = new Map<string, { best: number; arms: number }>()
  const add = (id: string, score: number) => {
    const entry = scores.get(id)
    if (!entry) scores.set(id, { best: score, arms: 1 })
    else {
      entry.best = Math.max(entry.best, score)
      entry.arms += 1
    }
  }

  for (const hit of titleArm.hits) {
    docs.set(hit.id, hit)
    add(hit.id, hit._rankingScore ?? 0)
  }
  for (const hit of descriptionArm.hits) {
    docs.set(hit.id, hit)
    add(hit.id, (hit._rankingScore ?? 0) * DESCRIPTION_WEIGHT)
  }
  if (semanticArm?.hits.length) {
    const similarities = semanticArm.hits.map((h) => h._rankingScore ?? 0)
    const sorted = [...similarities].sort((a, b) => a - b)
    const noise = sorted[Math.floor(sorted.length / 2)]
    let kept = 0
    semanticArm.hits.forEach((hit, rank) => {
      docs.set(hit.id, hit)
      const lift = (hit._rankingScore ?? 0) - noise
      // Requête « dans le thème » (peau sèche) : tout le catalogue est proche,
      // le meilleur ne se détache pas du bruit. Il départage alors les
      // résultats texte qu'il confirme — sans jamais en créer seul.
      const entry = scores.get(hit.id)
      if (lift < SEMANTIC_LIFT && entry && lift > 0 && rank < SEMANTIC_CONFIRM_TOP) {
        entry.best += SEMANTIC_CONFIRM_BONUS * (1 - rank / SEMANTIC_CONFIRM_TOP)
      }
      if (lift < SEMANTIC_LIFT || kept >= SEMANTIC_MAX) return
      kept += 1
      // 0.86 (juste au-dessus du bruit) → 1 (très net)
      add(hit.id, 0.86 + Math.min(1, (lift - SEMANTIC_LIFT) / 0.025) * 0.14)
    })
  }

  const ranked = [...scores.entries()]
    .map(([id, s]) => ({ id, score: s.best + (s.arms - 1) * MULTI_ARM_BONUS }))
    .sort((a, b) => b.score - a.score)

  const hits = ranked
    .map(({ id }) => docs.get(id))
    .filter((hit): hit is CatalogHit => Boolean(hit?.handle))
    .map(({ id, handle, title, thumbnail, category_handles, prices }) => ({
      id,
      handle,
      title,
      thumbnail,
      category_handles: category_handles ?? [],
      prices,
    }))

  const counts = new Map<string, number>()
  for (const hit of hits) {
    for (const handle of hit.category_handles) {
      counts.set(handle, (counts.get(handle) ?? 0) + 1)
    }
  }
  // Catégories les plus SPÉCIFIQUES d'abord : « Cernes » (4/4 produits
  // trouvés) passe devant « Soins du visage » (10/30) — rappel × précision.
  const sizes = await categorySizes(meili)
  const categories = [...counts.entries()]
    .map(([handle, count]) => ({
      handle,
      count,
      weight: (count * count) / Math.max(sizes.get(handle) ?? count, count),
    }))
    .sort((a, b) => b.weight - a.weight || b.count - a.count)
    .map(({ handle, count }) => ({ handle, count }))

  const value = { query, hits, categories }
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string)
  cache.set(cacheKey, { at: Date.now(), value })
  return value
}
