import type { ExecArgs } from "@medusajs/framework/types"

import { reindexProducts } from "../lib/meilisearch/sync"

/** Réindexation manuelle : `pnpm exec medusa exec ./src/scripts/meilisearch-reindex.ts` */
export default async function run({ container }: ExecArgs) {
  const result = await reindexProducts(container)
  console.log(JSON.stringify(result))
}
