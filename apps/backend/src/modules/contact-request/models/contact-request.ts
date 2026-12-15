import { model } from "@medusajs/framework/utils"

/**
 * Demande adressée au service client depuis le formulaire guidé du site
 * (/[cc]/contact). Le sujet trie la demande ; `details` garde les réponses
 * propres au sujet (numéro de commande, soins souhaités, société…).
 */
const ContactRequest = model.define("contact_request", {
  id: model.id({ prefix: "creq" }).primaryKey(),
  reference: model.text().unique(),
  topic: model.text(),
  details: model.json().nullable(),
  message: model.text(),
  title: model.text().nullable(),
  first_name: model.text(),
  last_name: model.text(),
  email: model.text(),
  phone: model.text().nullable(),
  contact_method: model.text().default("email"),
  slot: model.text().nullable(),
  locale: model.text().nullable(),
  country_code: model.text().nullable(),
  status: model.enum(["new", "in_progress", "closed"]).default("new"),
  consent_at: model.dateTime(),
  metadata: model.json().nullable(),
})

export default ContactRequest
