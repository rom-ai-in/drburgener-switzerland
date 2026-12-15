import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { CONTACT_REQUEST_MODULE } from "../../../modules/contact-request"
import type ContactRequestModuleService from "../../../modules/contact-request/service"

/** Liste des demandes du service client (les plus récentes d'abord). */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service: ContactRequestModuleService = req.scope.resolve(CONTACT_REQUEST_MODULE)
  const limit = Math.min(Number(req.query.limit ?? 50) || 50, 200)
  const offset = Number(req.query.offset ?? 0) || 0
  const filters: Record<string, unknown> = {}
  if (typeof req.query.status === "string") filters.status = req.query.status
  if (typeof req.query.topic === "string") filters.topic = req.query.topic
  const [contact_requests, count] = await service.listAndCountContactRequests(filters, {
    order: { created_at: "DESC" },
    take: limit,
    skip: offset,
  })
  res.json({ contact_requests, count, limit, offset })
}
