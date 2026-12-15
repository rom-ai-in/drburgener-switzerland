import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { z } from "zod"

import { CONTACT_REQUEST_MODULE } from "../../../modules/contact-request"
import type ContactRequestModuleService from "../../../modules/contact-request/service"
import { CONTACT_TOPICS, newReference } from "../../../modules/contact-request/topics"

const DetailValue = z.union([
  z.string().trim().max(300),
  z.array(z.string().trim().max(80)).max(12),
])

const Body = z.object({
  topic: z.enum(CONTACT_TOPICS),
  details: z.record(z.string().max(40), DetailValue).default({}),
  message: z.string().trim().min(10).max(4000),
  title: z.enum(["mrs", "mr", "none"]).optional(),
  first_name: z.string().trim().min(1).max(80),
  last_name: z.string().trim().min(1).max(80),
  email: z.string().trim().max(200).pipe(z.email()),
  phone: z.string().trim().max(40).optional(),
  contact_method: z.enum(["email", "phone"]).default("email"),
  slot: z.enum(["morning", "noon", "afternoon", "evening"]).optional(),
  locale: z.string().max(12).optional(),
  country_code: z.string().max(2).optional(),
  consent: z.literal(true),
  // champ piège invisible : rempli = robot
  website: z.string().max(200).optional(),
})

// Limite simple par IP : 6 demandes / 15 min (mémoire du processus)
const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_WINDOW = 6
const hits = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_PER_WINDOW
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = Body.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      type: "invalid_data",
      message: "Invalid contact request",
      fields: parsed.error.issues.map((i) => i.path.join(".")),
    })
  }
  const body = parsed.data

  if (body.contact_method === "phone" && !body.phone) {
    return res.status(400).json({ type: "invalid_data", message: "Phone required", fields: ["phone"] })
  }

  const ip =
    String(req.headers["x-drb-client-ip"] ?? "").split(",")[0].trim() ||
    req.ip ||
    "unknown"
  if (rateLimited(ip)) {
    return res.status(429).json({ type: "rate_limited", message: "Too many requests" })
  }

  // Robot : réponse identique, rien n'est enregistré
  if (body.website) {
    return res.status(201).json({ reference: newReference() })
  }

  const service: ContactRequestModuleService = req.scope.resolve(CONTACT_REQUEST_MODULE)
  const created = await service.createContactRequests({
    reference: newReference(),
    topic: body.topic,
    details: body.details,
    message: body.message,
    title: body.title ?? null,
    first_name: body.first_name,
    last_name: body.last_name,
    email: body.email.toLowerCase(),
    phone: body.phone || null,
    contact_method: body.contact_method,
    slot: body.contact_method === "phone" ? body.slot ?? null : null,
    locale: body.locale ?? null,
    country_code: body.country_code ?? null,
    consent_at: new Date(),
    metadata: { user_agent: String(req.headers["user-agent"] ?? "").slice(0, 200) },
  })

  try {
    const eventBus = req.scope.resolve(Modules.EVENT_BUS)
    await eventBus.emit({ name: "contact_request.created", data: { id: created.id } })
  } catch {
    // l'enregistrement fait foi même si l'événement échoue
  }

  return res.status(201).json({ reference: created.reference })
}
