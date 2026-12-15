/**
 * Mesure d'audience e-commerce — événements GA4 recommandés poussés dans
 * `window.dataLayer` UNIQUEMENT (aucun appel réseau ici).
 *
 *  - Sans NEXT_PUBLIC_GTM_ID, GTM n'est jamais chargé (voir
 *    modules/consent/components/gtm-loader) : les événements restent dans un
 *    tableau en mémoire de l'onglet, rien ne quitte le navigateur.
 *  - Avec GTM, les balises GA4 respectent Google Consent Mode v2 (défaut
 *    « refusé » posé dans <head> par ConsentModeDefaults, mis à jour par
 *    saveConsent) : aucune mesure avant l'accord du visiteur.
 *  - Jamais de donnée personnelle : pas d'e-mail, de nom, d'adresse, d'ID
 *    client. Seulement des identifiants produit (handle), libellés,
 *    quantités, montants et devise.
 *
 * Usage (composants client) :
 *   track("add_to_cart", { currency: "CHF", value: 120, items: [toItem(...)] })
 */

export type EcommerceEvent =
  | "view_item_list"
  | "select_item"
  | "view_item"
  | "add_to_wishlist"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_shipping_info"
  | "add_payment_info"
  | "purchase"

/** Article GA4 (sous-ensemble utile, sans PII). */
export type AnalyticsItem = {
  /** handle produit (stable, lisible) */
  item_id: string
  item_name?: string
  item_variant?: string
  item_list_id?: string
  item_list_name?: string
  item_category?: string
  index?: number
  price?: number
  quantity?: number
}

export type EcommercePayload = {
  currency?: string
  value?: number
  item_list_id?: string
  item_list_name?: string
  transaction_id?: string
  tax?: number
  shipping?: number
  coupon?: string
  shipping_tier?: string
  payment_type?: string
  items: AnalyticsItem[]
}

// Clés interdites (garde-fou PII) — retirées si un appelant en passe par erreur.
const PII_KEYS = /^(email|e_mail|name|first_name|last_name|phone|address|address_1|address_2|postal_code|city|customer_id|user_id)$/i

function scrub<T extends Record<string, unknown>>(o: T): T {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(o)) {
    if (PII_KEYS.test(k) || v === undefined) continue
    out[k] = v
  }
  return out as T
}

/** Normalise un montant (unités majeures Medusa) — undefined si invalide. */
export function amount(v: unknown): number | undefined {
  const n = typeof v === "string" ? Number(v) : v
  return typeof n === "number" && Number.isFinite(n) ? Math.round(n * 100) / 100 : undefined
}

/** Construit un article GA4 à partir de champs produit/ligne. */
export function toItem(p: {
  handle?: string | null
  id?: string | null
  title?: string | null
  variant?: string | null
  price?: unknown
  quantity?: number
  index?: number
  listId?: string
  listName?: string
}): AnalyticsItem {
  return scrub({
    item_id: String(p.handle || p.id || "unknown"),
    item_name: p.title || undefined,
    item_variant: p.variant || undefined,
    price: amount(p.price),
    quantity: p.quantity,
    index: p.index,
    item_list_id: p.listId,
    item_list_name: p.listName,
  })
}

/** Somme prix × quantité des articles (champ `value` GA4). */
export function itemsValue(items: AnalyticsItem[]): number | undefined {
  let total = 0
  let any = false
  for (const it of items) {
    if (typeof it.price === "number") {
      total += it.price * (it.quantity ?? 1)
      any = true
    }
  }
  return any ? Math.round(total * 100) / 100 : undefined
}

/**
 * Pousse un événement e-commerce GA4 dans window.dataLayer (convention
 * GTM : `{ ecommerce: null }` d'abord pour vider l'objet précédent).
 * Sans effet côté serveur. Ne lève jamais.
 */
export function track(event: EcommerceEvent, payload: EcommercePayload): void {
  if (typeof window === "undefined") return
  try {
    const ecommerce = scrub({
      ...payload,
      currency: payload.currency?.toUpperCase(),
      value: payload.value ?? itemsValue(payload.items),
      items: payload.items.map((i) => scrub(i)),
    })
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ ecommerce: null })
    window.dataLayer.push({ event, ecommerce })
  } catch {
    /* la mesure ne doit jamais casser un parcours d'achat */
  }
}
