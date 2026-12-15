import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { z } from "zod"

import { CONTACT_REQUEST_MODULE } from "../../../../modules/contact-request"
import type ContactRequestModuleService from "../../../../modules/contact-request/service"

const Update = z.object({ status: z.enum(["new", "in_progress", "closed"]) })

/** Met à jour le statut d'une demande (nouvelle → en cours → close). */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = Update.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ type: "invalid_data", message: "Invalid status" })
  }
  const service: ContactRequestModuleService = req.scope.resolve(CONTACT_REQUEST_MODULE)
  const contact_request = await service.updateContactRequests({
    id: req.params.id,
    status: parsed.data.status,
  })
  res.json({ contact_request })
}
