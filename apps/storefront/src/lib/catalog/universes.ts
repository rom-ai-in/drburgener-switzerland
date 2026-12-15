/**
 * Arborescence éditoriale du catalogue (modèle Louis Vuitton).
 *
 * Medusa stocke 43 catégories À PLAT (aucun parent) : cette carte les range
 * en six univers. Elle alimente le fil d'Ariane, le carrousel de
 * sous-catégories en tête de page, les produits « vous aimerez aussi » et la
 * section « explorer d'autres univers » — aucune page ne reste une impasse.
 *
 * `landing` = catégorie « tout l'univers » quand elle existe (superset).
 */
export type Universe = {
  key: string
  titleKey: string
  landing?: string
  handles: string[]
}

export const UNIVERSES: Universe[] = [
  {
    key: "facial",
    titleKey: "store.groups.facial",
    landing: "face",
    handles: [
      "face",
      "luxury-facial-serums",
      "cream",
      "luxury-face-lotions",
      "luxury-face-masks",
      "luxury-facial-peelings",
      "luxury-exfoliants",
      "skin-cleansing",
      "luxury-sunscreen-products",
      "luxurious-hydrating-skincare",
      "luxurious-lifting-skincare",
      "luxurious-nourishing-skincare",
      "luxurious-repair-skincare",
      "luxurious-vitamin-c-radiance-skincare",
      "luxury-purity-skincare",
      "skincare-solutions",
    ],
  },
  {
    key: "eye",
    titleKey: "store.groups.eye",
    landing: "eye-contour",
    handles: ["eye-contour", "the-eye-contour-line", "patches"],
  },
  {
    key: "body",
    titleKey: "store.groups.body",
    landing: "body-care",
    handles: ["body-care", "creams", "scrubs", "nutritional-supplements"],
  },
  {
    key: "profiles",
    titleKey: "store.groups.profiles",
    handles: [
      "dry-skin",
      "mature-skin",
      "sensitive-skin",
      "oily-skin",
      "combined-skin",
      "hyperpigmented-skin",
      "all-skin-types",
      "dehydration",
      "dullness",
    ],
  },
  {
    key: "concerns",
    titleKey: "store.groups.concerns",
    handles: [
      "fineline-and-wrinkles",
      "hyperpigmentation",
      "acne-breakout",
      "redness",
      "dark-circles",
    ],
  },
  {
    key: "sets",
    titleKey: "store.groups.sets",
    landing: "gifts",
    handles: ["gifts", "limited-editions", "set", "time-renew", "cleansing-line", "accessories-en"],
  },
]

export const universeOf = (handle?: string | null): Universe | undefined =>
  handle ? UNIVERSES.find((u) => u.handles.includes(handle)) : undefined

/** lien d'entrée d'un univers : sa catégorie « tout », sinon sa 1re catégorie */
export const universeHref = (u: Universe) => `/categories/${u.landing ?? u.handles[0]}`
