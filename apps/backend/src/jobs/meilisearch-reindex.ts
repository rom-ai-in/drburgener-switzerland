import type { MedusaContainer } from "@medusajs/framework/types"

import { reindexProducts } from "../lib/meilisearch/sync"

/**
 * Filet de sécurité : certains changements n'émettent aucun événement
 * (listes de prix, liens catégorie en lot). Réindexation complète toutes les
 * 30 minutes — quelques secondes pour le catalogue entier.
 */
export default async function meilisearchReindexJob(container: MedusaContainer) {
  try {
    await reindexProducts(container)
  } catch (e) {
    container.resolve("logger").error(`[meilisearch] job en échec : ${(e as Error).message}`)
  }
}

export const config = {
  name: "meilisearch-reindex",
  schedule: "*/30 * * * *",
}
