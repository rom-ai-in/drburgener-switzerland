/**
 * Index Meilisearch de la recherche globale (overlay du header + page
 * /search). Le listing /store garde l'index Postgres natif de Medusa ; ici on
 * sert la recherche « texte libre » : tolérance aux fautes, synonymes
 * métier et recherche SÉMANTIQUE (embeddings calculés par Meilisearch
 * lui-même, aucun service en plus).
 *
 * Modèle : intfloat/multilingual-e5-small (multilingue, 384 dim., CPU).
 * e5 attend les préfixes `passage: ` (documents) et `query: ` (requêtes) :
 * le premier est dans le template ci-dessous, le second est ajouté par le
 * storefront sur la branche sémantique de la requête fédérée.
 */

export const MEILI_PRODUCT_INDEX =
  process.env.MEILI_PRODUCT_INDEX || "drb_products"

/** Langues des descriptions indexées (table `translation` + EN d'origine). */
export const DESCRIPTION_LOCALES: Record<string, string> = {
  fr: "fra",
  en: "eng",
  de: "deu",
  it: "ita",
  es: "spa",
  pt: "por",
  ar: "ara",
  zh: "cmn",
  ja: "jpn",
  ko: "kor",
}

const descriptionAttrs = Object.keys(DESCRIPTION_LOCALES).map(
  (code) => `description_${code}`
)

/** Mots vides FR/EN/DE : « quelque chose pour les cernes » → « cernes ». */
const STOP_WORDS = [
  // fr
  "le", "la", "les", "l", "un", "une", "des", "de", "du", "d", "et", "ou",
  "pour", "avec", "sans", "sur", "dans", "en", "au", "aux", "ce", "cette",
  "ces", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses", "notre",
  "nos", "votre", "vos", "leur", "leurs", "je", "tu", "il", "elle", "on",
  "nous", "vous", "ils", "elles", "qui", "que", "quoi", "quelque", "chose",
  "quelques", "est", "sont", "très", "veux", "voudrais", "cherche",
  // en
  "the", "a", "an", "and", "or", "for", "with", "without", "of", "to", "in",
  "on", "my", "your", "is", "are", "something", "some", "want", "need",
  // de
  "der", "die", "das", "ein", "eine", "und", "oder", "für", "mit", "ohne",
  "von", "zu", "im", "auf", "mein", "meine", "etwas",
]

/**
 * Groupes de synonymes (bidirectionnels) — vocabulaire client ↔ vocabulaire
 * catalogue (les noms produits sont en anglais : « Eye », « Hydra »…).
 */
const SYNONYM_GROUPS: string[][] = [
  ["cernes", "poches", "yeux", "contour des yeux", "eye", "eyes", "augenringe", "occhiaie", "ojeras"],
  ["rides", "ridules", "anti-rides", "anti-âge", "antiâge", "anti age", "anti-aging", "anti aging", "wrinkles", "falten", "rughe", "arrugas"],
  ["crème", "creme", "cream", "creme visage", "crema"],
  ["sérum", "serum", "siero"],
  ["solaire", "spf", "sunscreen", "sun", "soleil", "protection solaire", "sonnenschutz", "solare"],
  ["hydratant", "hydratante", "hydratation", "hydra", "moisturizer", "moisturiser", "feuchtigkeit", "idratante"],
  ["bougie", "candle", "kerze", "candela", "vela"],
  ["cadeau", "cadeaux", "offrir", "gift", "gifts", "geschenk", "geschenke", "regalo"],
  ["coffret", "coffrets", "set", "sets", "kit", "duo", "collection"],
  ["masque", "mask", "maske", "maschera", "mascarilla"],
  ["gommage", "exfoliant", "exfoliation", "peeling", "scrub", "gommage visage"],
  ["démaquillant", "nettoyant", "cleansing", "cleanser", "reinigung", "struccante"],
  ["corps", "body", "körper", "corpo", "cuerpo"],
  ["visage", "face", "gesicht", "viso", "rostro"],
  ["taches", "taches pigmentaires", "hyperpigmentation", "hyperpigmented", "pigmentation", "dark spots", "pigmentflecken"],
  ["acné", "acne", "imperfections", "boutons", "pickel", "brufoli"],
  ["peau grasse", "oily skin", "fettige haut", "pelle grassa"],
  ["peau sèche", "peau seche", "dry skin", "trockene haut", "pelle secca"],
  ["peau sensible", "sensitive skin", "rougeurs", "empfindliche haut"],
  ["peau mature", "mature skin", "reife haut"],
  ["fermeté", "ferme", "raffermissant", "firming", "firmness", "straffend", "collagène", "collagen", "kollagen"],
  ["éclat", "eclat", "radiance", "glow", "lumière", "teint terne", "terne"],
  ["or", "gold", "24 carats", "oro"],
  ["lotion", "tonique", "toner", "lozione"],
  ["vitamine c", "vitamin c", "vita c"],
  ["caviar", "kaviar"],
]

const synonyms = (): Record<string, string[]> => {
  const map: Record<string, Set<string>> = {}
  for (const group of SYNONYM_GROUPS) {
    for (const word of group) {
      map[word] ??= new Set()
      group.filter((w) => w !== word).forEach((w) => map[word].add(w))
    }
  }
  return Object.fromEntries(
    Object.entries(map).map(([word, set]) => [word, [...set]])
  )
}

export const PRODUCT_INDEX_SETTINGS = {
  searchableAttributes: ["title", "category_names", ...descriptionAttrs],
  displayedAttributes: [
    "id",
    "handle",
    "title",
    "thumbnail",
    "category_handles",
    "prices",
  ],
  filterableAttributes: ["category_handles"],
  localizedAttributes: Object.entries(DESCRIPTION_LOCALES).map(
    ([code, iso]) => ({
      attributePatterns: [`description_${code}`],
      locales: [iso],
    })
  ),
  stopWords: STOP_WORDS,
  synonyms: synonyms(),
  typoTolerance: { enabled: true },
  pagination: { maxTotalHits: 500 },
  embedders: {
    default: {
      source: "huggingFace",
      model: "intfloat/multilingual-e5-small",
      documentTemplate:
        "passage: {{doc.title}}. {{doc.category_names | join: ', '}}. {{doc.description_fr | truncatewords: 80}}",
      documentTemplateMaxBytes: 1500,
    },
  },
}
