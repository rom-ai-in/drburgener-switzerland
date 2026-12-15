/**
 * Formulaire de contact guidé — sujets et questions propres à chaque sujet.
 * Les libellés sont dans les dictionnaires : `cs.topic.<sujet>`,
 * `cs.f.<champ>` et `cs.f.<champ>.<option>`. Même liste de sujets que le
 * backend (apps/backend/src/modules/contact-request/topics.ts).
 */
export const CONTACT_TOPICS = [
  "advice",
  "order",
  "haute-couture",
  "clinic",
  "gift",
  "business",
  "press",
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

export const TOPIC_FIELDS: Record<ContactTopic, TopicField[]> = {
  advice: [
    { id: "need", kind: "single", options: ["routine", "product", "ingredient"], required: true },
    {
      id: "skin",
      kind: "single",
      options: ["dry", "oily", "combination", "sensitive", "mature", "unsure"],
    },
    {
      id: "concerns",
      kind: "multi",
      options: ["wrinkles", "radiance", "redness", "pigmentation", "dehydration", "darkCircles", "blemishes"],
    },
    { id: "product", kind: "text", placeholder: "cs.f.product.ph" },
  ],
  order: [
    { id: "orderNumber", kind: "text", hint: "cs.f.orderNumber.hint" },
    {
      id: "orderTopic",
      kind: "single",
      options: ["tracking", "delivery", "return", "damaged", "change", "invoice"],
      required: true,
    },
  ],
  "haute-couture": [
    { id: "hcStage", kind: "single", options: ["discover", "assessment", "renewal"], required: true },
  ],
  clinic: [
    {
      id: "treatments",
      kind: "multi",
      options: ["facial", "body", "assessment", "aesthetic", "regenerative", "surgery"],
      required: true,
    },
    { id: "timing", kind: "single", options: ["week", "month", "flexible"] },
  ],
  gift: [
    {
      id: "occasion",
      kind: "single",
      options: ["birthday", "wedding", "thanks", "holidays", "other"],
      required: true,
    },
    { id: "giftDate", kind: "date" },
  ],
  business: [
    { id: "company", kind: "text", required: true, autoComplete: "organization" },
    { id: "country", kind: "text", autoComplete: "country-name" },
    {
      id: "bizType",
      kind: "single",
      options: ["spa", "distribution", "corporate", "other"],
      required: true,
    },
  ],
  press: [
    { id: "outlet", kind: "text", required: true, autoComplete: "organization" },
    { id: "deadline", kind: "date" },
  ],
  other: [{ id: "subject", kind: "text", required: true }],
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
