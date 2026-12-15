/**
 * Champs complémentaires du checkout (parité site WooCommerce) :
 * « Comment nous avez-vous connus ? »* (+ précision spa partenaire),
 * notes de commande, opt-in newsletter, acceptation des CGV*.
 *
 * Stockés dans `cart.metadata` (fusionnés avec les clés existantes) —
 * Medusa recopie `cart.metadata` dans `order.metadata` à la complétion.
 * Module sans directive : partagé entre la server action et les composants.
 */

export const HEARD_ABOUT_OPTIONS = [
  "spa_partner",
  "online_ads",
  "social_media",
  "google_search",
  "other",
] as const

export type HeardAbout = (typeof HEARD_ABOUT_OPTIONS)[number]

export const HEARD_ABOUT_SPA: HeardAbout = "spa_partner"

export const ORDER_NOTES_MAX = 1000
export const HEARD_ABOUT_SPA_MAX = 200

export type CheckoutExtras = {
  heardAbout: HeardAbout | ""
  heardAboutSpa: string
  orderNotes: string
  newsletterOptIn: boolean
  /** ISO 8601 — horodatage de l'acceptation des CGV, "" si non acceptées */
  termsAcceptedAt: string
}

export const isHeardAbout = (value: unknown): value is HeardAbout =>
  typeof value === "string" &&
  (HEARD_ABOUT_OPTIONS as readonly string[]).includes(value)

/** Lit l'état initial depuis `cart.metadata` (valeurs inconnues ignorées). */
export function readCheckoutExtras(
  metadata: Record<string, unknown> | null | undefined
): CheckoutExtras {
  const m = metadata ?? {}
  const str = (v: unknown) => (typeof v === "string" ? v : "")
  return {
    heardAbout: isHeardAbout(m.heard_about) ? m.heard_about : "",
    heardAboutSpa: str(m.heard_about_spa),
    orderNotes: str(m.order_notes),
    newsletterOptIn: m.newsletter_opt_in === true,
    termsAcceptedAt: str(m.terms_accepted_at),
  }
}

export type CheckoutExtrasErrors = {
  heardAbout: boolean
  terms: boolean
}

export function validateCheckoutExtras(
  extras: CheckoutExtras
): CheckoutExtrasErrors {
  return {
    heardAbout: !extras.heardAbout,
    terms: !extras.termsAcceptedAt,
  }
}

/**
 * Patch metadata prêt à fusionner. Une chaîne vide SUPPRIME la clé côté
 * Medusa (comportement vérifié) : champs facultatifs vidés et CGV décochées
 * ne laissent donc aucune valeur résiduelle.
 */
export function toMetadataPatch(
  extras: CheckoutExtras
): Record<string, string | boolean> {
  const spa =
    extras.heardAbout === HEARD_ABOUT_SPA
      ? extras.heardAboutSpa.trim().slice(0, HEARD_ABOUT_SPA_MAX)
      : ""
  return {
    heard_about: isHeardAbout(extras.heardAbout) ? extras.heardAbout : "",
    heard_about_spa: spa,
    order_notes: extras.orderNotes.trim().slice(0, ORDER_NOTES_MAX),
    newsletter_opt_in: extras.newsletterOptIn === true,
    terms_accepted_at: extras.termsAcceptedAt,
  }
}
