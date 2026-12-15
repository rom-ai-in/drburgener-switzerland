/** Texte éditorial SEO d'une catégorie (Medusa ne traduit pas les catégories). */
export type CategoryCopy = {
  /** Accroche courte affichée sous le titre (et meta description). */
  intro: string
  /** Paragraphes longs du bloc SEO en fin de page. */
  body?: string[]
}

/** Clé = handle Medusa de la catégorie. */
export type CategoryCopyMap = Record<string, CategoryCopy>
