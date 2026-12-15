/** Sujets du formulaire guidé — même liste que le storefront. */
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

/** Boîte de réception de chaque sujet (une seule adresse publique à ce jour). */
export const TOPIC_INBOX: Record<ContactTopic, string> = {
  advice: "moments@drburgener.com",
  order: "moments@drburgener.com",
  "haute-couture": "moments@drburgener.com",
  clinic: "moments@drburgener.com",
  gift: "moments@drburgener.com",
  business: "moments@drburgener.com",
  press: "moments@drburgener.com",
  other: "moments@drburgener.com",
}

// Alphabet sans caractères ambigus (0/O, 1/I/L)
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"

export function newReference(): string {
  let s = ""
  for (let i = 0; i < 6; i++) {
    s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  }
  return `DRB-${s}`
}
