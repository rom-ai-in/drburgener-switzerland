/**
 * Contenu éditorial « La Maison » (pages de marque, rituels, journal,
 * consultation). Un fichier par locale (`en.ts`, `fr.ts`, …) exporte un
 * objet `EditorialContent` de MÊME forme — seules les chaînes changent.
 * Les images sont servies localement (`/media/...`).
 */

export type EditorialImage = { src: string; alt: string }

export type EditorialStep = {
  title: string
  body: string
  /** handle produit Medusa (lien « Découvrir » + carte produit) */
  productHandle?: string
}

export type EditorialSection = {
  eyebrow?: string
  heading?: string
  paragraphs?: string[]
  /** liste à puces fines */
  list?: string[]
  image?: EditorialImage
  /** mise en page de la section (défaut : "text") */
  layout?: "text" | "image-left" | "image-right" | "full-image"
  steps?: EditorialStep[]
  quote?: { text: string; author?: string }
}

export type SpaPartner = {
  name: string
  city: string
  country: string
  description: string
  image?: EditorialImage
  /**
   * URL `/maison/spas/<slug>` — CALCULÉ, jamais écrit dans les fichiers de
   * langue : `withSpaSlugs()` (lib/content/editorial/spas.ts) le dérive du
   * partenaire de même rang dans en.ts (spa-slug.ts) → identique ×10 langues.
   */
  slug?: string
  /** Pays anglais en kebab-case (filtre `?country=` de /maison/spas) — calculé comme `slug`. */
  countrySlug?: string
}

/** Texte long d'une page spa (copie du site d'origine, EN/FR uniquement). */
export type SpaDetailNode =
  | { type: "p"; text: string }
  | { type: "list"; items: { term: string; text: string }[] }

export type SpaDetail = {
  blocks: { heading?: string; nodes: SpaDetailNode[] }[]
}

export type PressArticle = {
  publication: string
  title: string
  date: string
  excerpt: string
  image?: EditorialImage
  url?: string
}

export type EditorialPage = {
  slug: string
  /** libellé court de navigation (1-3 mots) : « Haute Couture », « Peau mature », « Presse » */
  navLabel: string
  eyebrow: string
  title: string
  intro: string
  metaTitle: string
  metaDescription: string
  hero?: EditorialImage
  sections: EditorialSection[]
  /** sélection produits « Le rituel en boutique » */
  productHandles?: string[]
  partners?: SpaPartner[]
  articles?: PressArticle[]
  cta?: { label: string; href: string }
}

export type QuizOption = { label: string; value: string }
export type QuizQuestion = { id: string; question: string; options: QuizOption[] }

export type Consultation = {
  eyebrow: string
  title: string
  intro: string
  metaTitle: string
  metaDescription: string
  questions: QuizQuestion[]
  /** clé = valeur de skin type (réponse de la question "skin") → slug de rituel */
  resultTitle: string
  resultIntro: string
  restart: string
  next: string
  back: string
  seeRitual: string
  stepLabel: string
}

export type EditorialContent = {
  /** pages Maison : haute-couture, clinic, laboratory, history, values, spas, press */
  maison: Record<string, EditorialPage>
  /** rituels : mature-skin, sensitive-skin, dry-skin, oily-skin, combination-skin, hyperpigmented-skin */
  rituals: Record<string, EditorialPage>
  /** journal : articles de blog */
  journal: Record<string, EditorialPage>
  consultation: Consultation
  /** libellés de navigation des index (Maison, Rituels, Journal) */
  labels: {
    maison: string
    maisonIntro: string
    rituals: string
    ritualsIntro: string
    journal: string
    journalIntro: string
    readMore: string
    shopTheRitual: string
    discover: string
    step: string
    partnersByCountry: string
    readArticle: string
  }
}
