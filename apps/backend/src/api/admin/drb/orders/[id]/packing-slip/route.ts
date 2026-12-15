import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { loadOrderForMail } from "../../../../../../lib/drb-mail"
import { renderPackingSlip } from "../../../../../../modules/drb-notification/templates/packing-slip"

/**
 * GET /admin/drb/orders/:id/packing-slip[?lang=fr] — bordereau imprimable (HTML A4, noir et blanc).
 * Commande cadeau (metadata.gift.is_gift) → « Bordereau cadeau » sans aucun prix.
 * Authentification admin standard (session cookie ou Bearer).
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const order = await loadOrderForMail(req.scope, req.params.id)
  if (!order) {
    return res.status(404).json({ type: "not_found", message: `Order ${req.params.id} not found` })
  }
  const lang = typeof req.query.lang === "string" ? req.query.lang.slice(0, 35) : undefined
  const html = renderPackingSlip(order, { locale: lang })
  res.setHeader("Content-Type", "text/html; charset=utf-8")
  res.setHeader("Cache-Control", "no-store")
  res.setHeader("X-Robots-Tag", "noindex")
  res.status(200).send(html)
}
