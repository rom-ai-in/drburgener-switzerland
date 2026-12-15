/**
 * Preuves produit (metadata Medusa) — données RÉELLES collectées sur le site
 * d'origine drburgener.com (Store API WooCommerce EN/FR, brochure retail,
 * page « Our Laboratory ») : voir apps/backend/src/scripts/data/product-proofs.json.
 *
 * Champs lus (tous optionnels) :
 *  - inci: string                      liste INCI complète telle que publiée
 *  - net_content: {value, unit}        contenu net
 *  - pao: string                       période après ouverture (ex. « 12M »)
 *  - made_in: "CH"                     formulé et produit en Suisse (source publiée)
 *  - product_kind: "food_supplement" | "accessory"   hors cosmétique (pas de précautions cosmétiques)
 *  - key_ingredients_i18n: {lang: [{name, benefit}]}
 *  - benefits_i18n:        {lang: string[]}
 *  - how_to_use_i18n:      {lang: string[]}
 *  - clinical_i18n:        {lang: [{value, claim, footnote}]}
 *  - tested_i18n:          {lang: string}
 *  - warnings_i18n:        {lang: string[]}
 * Sélection de langue : langue de base de la locale (fr-FR → fr), repli EN.
 */

export type KeyIngredient = { name: string; benefit?: string }
export type ClinicalResult = { value: string; claim: string; footnote?: string }

export type ProductProof = {
  inci: string | null
  net: { value: number; unit: "ml" | "g" } | null
  pao: string | null
  madeInSwitzerland: boolean
  /** produit cosmétique (précautions d'usage cosmétiques pertinentes) */
  isCosmetic: boolean
  keyIngredients: KeyIngredient[]
  benefits: string[]
  howTo: string[]
  clinical: ClinicalResult[]
  tested: string | null
  warnings: string[]
}

type Meta = Record<string, unknown> | null | undefined

export function baseLang(locale: string | null | undefined): string {
  return (locale || "en").split("-")[0].toLowerCase()
}

function pick<T>(meta: Meta, key: string, lang: string): T | undefined {
  const field = meta?.[key]
  if (!field || typeof field !== "object") return undefined
  const byLang = field as Record<string, unknown>
  return (byLang[lang] ?? byLang.en) as T | undefined
}

const asStrings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((s): s is string => typeof s === "string" && s.trim() !== "") : []

export function getProductProof(
  product: { metadata?: Meta },
  locale: string | null | undefined
): ProductProof {
  const meta = product.metadata
  const lang = baseLang(locale)

  const netRaw = meta?.net_content as { value?: unknown; unit?: unknown } | undefined
  const net =
    netRaw && typeof netRaw.value === "number" && netRaw.value > 0 &&
    (netRaw.unit === "ml" || netRaw.unit === "g")
      ? { value: netRaw.value, unit: netRaw.unit as "ml" | "g" }
      : null

  const ki = pick<unknown>(meta, "key_ingredients_i18n", lang)
  const keyIngredients: KeyIngredient[] = Array.isArray(ki)
    ? ki
        .filter((k): k is KeyIngredient => !!k && typeof (k as KeyIngredient).name === "string")
        .map((k) => ({ name: k.name, benefit: k.benefit || undefined }))
    : []

  const cl = pick<unknown>(meta, "clinical_i18n", lang)
  const clinical: ClinicalResult[] = Array.isArray(cl)
    ? cl.filter(
        (c): c is ClinicalResult =>
          !!c && typeof (c as ClinicalResult).value === "string" && typeof (c as ClinicalResult).claim === "string"
      )
    : []

  const tested = pick<unknown>(meta, "tested_i18n", lang)

  return {
    inci: typeof meta?.inci === "string" && meta.inci.trim() ? meta.inci.trim() : null,
    net,
    pao: typeof meta?.pao === "string" && meta.pao.trim() ? meta.pao.trim() : null,
    madeInSwitzerland: meta?.made_in === "CH",
    isCosmetic: meta?.product_kind !== "food_supplement" && meta?.product_kind !== "accessory",
    keyIngredients,
    benefits: asStrings(pick(meta, "benefits_i18n", lang)),
    howTo: asStrings(pick(meta, "how_to_use_i18n", lang)),
    clinical,
    tested: typeof tested === "string" && tested.trim() ? tested : null,
    warnings: asStrings(pick(meta, "warnings_i18n", lang)),
  }
}

/** Marqueurs de renvoi : une note identique = un même marqueur (*, **, †, ‡). */
const MARKERS = ["*", "**", "†", "‡", "§"]
export function footnoteMarkers(results: ClinicalResult[]) {
  const notes: string[] = []
  const markerOf = results.map((r) => {
    if (!r.footnote) return ""
    let i = notes.indexOf(r.footnote)
    if (i === -1) {
      notes.push(r.footnote)
      i = notes.length - 1
    }
    return MARKERS[i] ?? `(${i + 1})`
  })
  return {
    markerOf,
    notes: notes.map((text, i) => ({ marker: MARKERS[i] ?? `(${i + 1})`, text })),
  }
}

/** « 30 ml », « 65,9 g » selon la locale. */
export function formatNet(net: { value: number; unit: string }, locale: string) {
  let n: string
  try {
    n = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(net.value)
  } catch {
    n = String(net.value)
  }
  return `${n}\u00a0${net.unit}`
}
