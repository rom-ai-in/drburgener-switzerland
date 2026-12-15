import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

import { reindexProducts } from "../lib/meilisearch/sync"

/**
 * Garde l'index Meilisearch de la recherche globale à jour : tout changement
 * catalogue (produit, variante, prix, catégorie, traduction) déclenche une
 * réindexation complète, regroupée sur 3 s (un import de 50 produits = une
 * seule passe). Le catalogue tient en un lot ; Meilisearch ne recalcule les
 * embeddings que des documents dont le texte a changé.
 */
let timer: NodeJS.Timeout | undefined
let running: Promise<unknown> | undefined
let pending = false

export default async function meilisearchProductSync({
  container,
}: SubscriberArgs<unknown>) {
  const logger = container.resolve("logger")
  clearTimeout(timer)
  timer = setTimeout(async () => {
    if (running) {
      pending = true
      return
    }
    do {
      pending = false
      running = reindexProducts(container).catch((e) =>
        logger.error(`[meilisearch] sync en échec : ${(e as Error).message}`)
      )
      await running
      running = undefined
    } while (pending)
  }, 3000)
}

export const config: SubscriberConfig = {
  event: [
    "product.created",
    "product.updated",
    "product.deleted",
    "product-variant.created",
    "product-variant.updated",
    "product-variant.deleted",
    "product-category.created",
    "product-category.updated",
    "product-category.deleted",
    "price.created",
    "price.updated",
    "price.deleted",
    "translation.created",
    "translation.updated",
    "translation.deleted",
  ],
}
