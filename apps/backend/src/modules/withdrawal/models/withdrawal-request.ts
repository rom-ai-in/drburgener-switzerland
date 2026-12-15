import { model } from "@medusajs/framework/utils"

/**
 * Déclaration de rétractation (droit de rétractation UE, directive 2011/83/UE)
 * reçue via le formulaire du site. `received_at` = date de réception des articles.
 */
const WithdrawalRequest = model.define("withdrawal_request", {
  id: model.id({ prefix: "wdr" }).primaryKey(),
  order_display_id: model.text().searchable(),
  order_id: model.text().nullable(),
  email: model.text().searchable(),
  name: model.text(),
  address: model.text().nullable(),
  items_text: model.text().nullable(),
  received_at: model.dateTime().nullable(),
  message: model.text().nullable(),
  locale: model.text().nullable(),
  status: model.enum(["received", "in_progress", "refunded", "rejected"]).default("received"),
  metadata: model.json().nullable(),
})

export default WithdrawalRequest
