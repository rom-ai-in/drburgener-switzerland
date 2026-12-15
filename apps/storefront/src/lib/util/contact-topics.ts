/**
 * Formulaire de contact guidé — sujets du service client Dr Burgener.
 * Les libellés sont dans les dictionnaires : `cs.topic.<sujet>`,
 * `cs.f.<champ>` et `cs.f.<champ>.<option>`. Même liste de sujets que le
 * backend (apps/backend/src/modules/contact-request/topics.ts).
 */
export const CONTACT_TOPICS = [
  "order",
  "advice",
  "gift",
  "haute-couture",
  "account",
  "other",
] as const

export type ContactTopic = (typeof CONTACT_TOPICS)[number]

export const isContactTopic = (v: unknown): v is ContactTopic =>
  typeof v === "string" && (CONTACT_TOPICS as readonly string[]).includes(v)

export type TopicField = {
  id: string
  kind: "single" | "multi" | "text" | "date"
  options?: string[]
  required?: boolean
  /** clé d'aide affichée sous le champ */
  hint?: string
  /** clé de texte indicatif */
  placeholder?: string
  autoComplete?: string
}

/** Seule précision demandée : le numéro de commande (facultatif). */
export const TOPIC_FIELDS: Record<ContactTopic, TopicField[]> = {
  order: [{ id: "orderNumber", kind: "text", hint: "cs.f.orderNumber.hint" }],
  advice: [],
  gift: [],
  "haute-couture": [],
  account: [],
  other: [],
}

export const CONTACT_SLOTS = ["morning", "noon", "afternoon", "evening"] as const

export type ContactPayload = {
  topic: ContactTopic
  details: Record<string, string | string[]>
  message: string
  title?: "mrs" | "mr" | "none"
  first_name: string
  last_name: string
  email: string
  phone?: string
  contact_method: "email" | "phone"
  slot?: (typeof CONTACT_SLOTS)[number]
  consent: true
  website?: string
}
