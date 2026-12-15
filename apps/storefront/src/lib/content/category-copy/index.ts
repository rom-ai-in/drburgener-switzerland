import { resolveLocale } from "@lib/i18n/server"

import type { CategoryCopy, CategoryCopyMap } from "./types"

export type { CategoryCopy, CategoryCopyMap } from "./types"

type Loader = () => Promise<{ default: CategoryCopyMap }>

/**
 * Textes SEO des catégories, repris du site drburgener.com (WooCommerce)
 * et traduits ×10. Chargeur par langue de base (fr-FR → fr).
 */
const LOADERS: Record<string, Loader> = {
  en: () => import("./en"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  it: () => import("./it"),
  es: () => import("./es"),
  pt: () => import("./pt"),
  ar: () => import("./ar"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
  ko: () => import("./ko"),
}

/**
 * Texte de la catégorie dans la langue courante. Une catégorie sans
 * traduction renvoie `null` (jamais d'anglais sur une page FR/DE/…).
 * Une locale inconnue suit l'interface : anglais.
 */
export async function getCategoryCopy(
  handle: string
): Promise<CategoryCopy | null> {
  const locale = await resolveLocale()
  const base = locale.toLowerCase().split("-")[0]
  const load = LOADERS[base] ?? LOADERS.en
  const copy = (await load()).default[handle]
  return copy?.intro ? copy : null
}

/**
 * Meta description ≤ max caractères, coupée proprement : à un espace, ou
 * après une ponctuation CJK (、。，) pour le japonais / chinois sans espaces.
 */
export function toMetaDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  let at = -1
  for (let i = cut.length - 1; i > max * 0.5; i--) {
    const c = cut[i]
    if (c === " ") {
      at = i
      break
    }
    if ("、。，；：！？".includes(c)) {
      at = i + 1
      break
    }
  }
  const head = (at > 0 ? cut.slice(0, at) : cut).replace(
    /[\s,;:.\-–—、。，；：]+$/,
    ""
  )
  return `${head}…`
}
