/**
 * Échantillons offerts + commande cadeau — contrat partagé panier ⇄ checkout
 * ⇄ confirmation ⇄ backend (lu dans `order.metadata`, la metadata du panier
 * étant recopiée dans la commande à la complétion).
 *
 *   metadata.samples : [{ handle, title }]           (≤ MAX_SAMPLES)
 *   metadata.gift    : { is_gift: boolean, message?: string (≤ 250) }
 *   metadata.locale  : locale BCP-47 du site au moment de la commande
 *
 * Module PUR (aucun import serveur) : utilisable côté client et serveur.
 */

/** Sélection curatée : produits réels du catalogue (handles en base). */
export const SAMPLE_HANDLES = [
  "the-grand-cru-gold-face-serum",
  "the-ha-xpress-face-serum",
  "the-green-caviar-face-cream",
  "the-collagen-intense-face-cream",
  "la-creme-visage-vita-c",
  "time-renew-matrix-50-ml",
] as const

export const MAX_SAMPLES = 2
export const GIFT_MESSAGE_MAX = 250

export type SampleChoice = { handle: string; title: string }
export type SampleOption = SampleChoice & { thumbnail: string | null }
export type GiftOption = { is_gift: boolean; message?: string }

export const isSampleHandle = (handle: unknown): handle is string =>
  typeof handle === "string" &&
  (SAMPLE_HANDLES as readonly string[]).includes(handle)

/** Lecture tolérante de `metadata.samples` (valeurs inconnues ignorées). */
export function readSamples(
  metadata: Record<string, unknown> | null | undefined
): SampleChoice[] {
  const raw = metadata?.samples
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const out: SampleChoice[] = []
  for (const entry of raw) {
    const handle = (entry as { handle?: unknown })?.handle
    const title = (entry as { title?: unknown })?.title
    if (typeof handle !== "string" || seen.has(handle)) continue
    seen.add(handle)
    out.push({ handle, title: typeof title === "string" ? title : handle })
    if (out.length >= MAX_SAMPLES) break
  }
  return out
}

/** Lecture tolérante de `metadata.gift`. */
export function readGift(
  metadata: Record<string, unknown> | null | undefined
): GiftOption {
  const raw = metadata?.gift as { is_gift?: unknown; message?: unknown } | null
  if (!raw || typeof raw !== "object") return { is_gift: false }
  const message =
    typeof raw.message === "string"
      ? raw.message.slice(0, GIFT_MESSAGE_MAX)
      : undefined
  return { is_gift: raw.is_gift === true, ...(message ? { message } : {}) }
}

/**
 * Options proposées : on écarte les produits déjà dans le panier (sauf s'ils
 * étaient déjà choisis comme échantillon).
 */
export const filterSampleOptions = (
  options: SampleOption[],
  cartHandles: (string | null | undefined)[],
  selected: SampleChoice[]
) => {
  const inCart = new Set(cartHandles.filter(Boolean) as string[])
  const chosen = new Set(selected.map((s) => s.handle))
  return options.filter((o) => !inCart.has(o.handle) || chosen.has(o.handle))
}

/** Normalise un message cadeau (espaces de bord, longueur max). */
export const normalizeGiftMessage = (message: unknown) =>
  typeof message === "string"
    ? message.replace(/\r\n/g, "\n").trim().slice(0, GIFT_MESSAGE_MAX)
    : ""
