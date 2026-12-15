/**
 * Prix unitaire (OIP suisse art. 5 / directive UE 98/6/CE) — prix au litre
 * calculé à partir du contenu net du produit.
 *
 * Source du contenu net : `product.metadata.net_content` = { value: number, unit: "ml" | "g" }
 * (renseigné depuis les fiches d'origine). Repli : un volume lisible dans le
 * titre / sous-titre / titre de variante (« 30 ml », « 50ml », « 2 x 15 ml »).
 * Sets / coffrets sans contenu unique → null (pas d'affichage, comme La Prairie).
 */

type NetContent = { value: number; unit: "ml" | "g" }

const VOLUME_RE = /(?:(\d+)\s*[x×]\s*)?(\d+(?:[.,]\d+)?)\s*(ml|g)\b/i

export function parseNetContent(...texts: (string | null | undefined)[]): NetContent | null {
  for (const text of texts) {
    if (!text) continue
    const m = text.match(VOLUME_RE)
    if (m) {
      const count = m[1] ? Number(m[1]) : 1
      const value = Number(m[2].replace(",", ".")) * count
      if (value > 0) return { value, unit: m[3].toLowerCase() as "ml" | "g" }
    }
  }
  return null
}

export function getNetContent(product: {
  title?: string | null
  subtitle?: string | null
  metadata?: Record<string, unknown> | null
}, variantTitle?: string | null): NetContent | null {
  const meta = product.metadata?.net_content as Partial<NetContent> | undefined
  if (meta && typeof meta.value === "number" && meta.value > 0 && (meta.unit === "ml" || meta.unit === "g")) {
    return { value: meta.value, unit: meta.unit }
  }
  return parseNetContent(variantTitle, product.title, product.subtitle)
}

/**
 * Prix au litre (ou au kg). `amount` = prix TTC en unités majeures (ex. 390 pour CHF 390).
 * Renvoie { perUnit: number, unitLabel: "l" | "kg" } ou null.
 */
export function unitPrice(amount: number | null | undefined, net: NetContent | null) {
  if (!net || !amount || amount <= 0) return null
  const perUnit = (amount / net.value) * 1000
  return { perUnit, unitLabel: net.unit === "ml" ? "l" : "kg", net }
}
