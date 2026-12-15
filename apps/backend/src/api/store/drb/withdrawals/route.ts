import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { z } from "zod"

import { sendMail, shopInbox } from "../../../../lib/drb-mail"
import { WITHDRAWAL_MODULE } from "../../../../modules/withdrawal"
import type WithdrawalModuleService from "../../../../modules/withdrawal/service"

/**
 * POST /store/drb/withdrawals — déclaration de rétractation (directive 2011/83/UE).
 * En-tête requis : x-publishable-api-key. Enregistre la demande, envoie
 * l'accusé de réception au client (withdrawal-ack) et prévient la boutique
 * (withdrawal-notify, MAIL_SHOP). Réponse 201 { id, created_at }.
 */
const MAX_MESSAGE_BYTES = 2048

const Body = z.object({
  email: z.string().trim().max(200).pipe(z.email()),
  name: z.string().trim().min(1).max(160),
  order_display_id: z
    .union([z.string(), z.number()])
    .transform((v) => String(v).trim().replace(/^#/, ""))
    .pipe(z.string().min(1).max(32)),
  address: z.string().trim().max(500).optional(),
  items_text: z.string().trim().max(2000).optional(),
  received_at: z
    .string()
    .trim()
    .max(40)
    .refine((v) => !v || !isNaN(new Date(v).getTime()), "invalid date")
    .optional(),
  message: z.string().trim().optional(),
  locale: z.string().trim().max(35).optional(),
  // champ piège invisible : rempli = robot
  website: z.string().max(200).optional(),
})

// Limite simple par IP : 5 déclarations / 15 min (mémoire du processus)
const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()
function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_PER_WINDOW
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = Body.safeParse(req.body ?? {})
  if (!parsed.success) {
    return res.status(400).json({
      type: "invalid_data",
      message: "Invalid withdrawal request",
      fields: parsed.error.issues.map((i) => i.path.join(".")),
    })
  }
  const body = parsed.data
  if (body.message && Buffer.byteLength(body.message, "utf8") > MAX_MESSAGE_BYTES) {
    return res.status(400).json({ type: "invalid_data", message: "Message too long (max 2 KB)", fields: ["message"] })
  }

  const ip = String(req.headers["x-drb-client-ip"] ?? "").split(",")[0].trim() || req.ip || "unknown"
  if (rateLimited(ip)) {
    return res.status(429).json({ type: "rate_limited", message: "Too many requests" })
  }
  if (body.website) {
    // Robot : réponse plausible, rien n'est enregistré
    return res.status(201).json({ id: "wdr_ignored", created_at: new Date().toISOString() })
  }

  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)
  const email = body.email.toLowerCase()

  // Rapprochement avec la commande (informatif : la déclaration est valable dans tous les cas)
  let order: { id: string; display_id?: unknown; email?: string | null } | null = null
  let orderMatch: "ok" | "email_mismatch" | "not_found" = "not_found"
  const displayId = Number(body.order_display_id)
  if (Number.isInteger(displayId) && displayId > 0) {
    try {
      const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
      const { data } = await query.graph({
        entity: "order",
        fields: ["id", "display_id", "email"],
        // display_id est un entier en base (le type généré le déclare en string)
        filters: { display_id: displayId } as Record<string, unknown>,
      })
      const found = data?.[0] as unknown as { id: string; display_id?: unknown; email?: string | null } | undefined
      if (found) {
        order = found
        orderMatch = (found.email ?? "").toLowerCase() === email ? "ok" : "email_mismatch"
      }
    } catch (e) {
      logger.warn(`[withdrawal] recherche commande ${displayId} : ${(e as Error).message}`)
    }
  }

  const service: WithdrawalModuleService = req.scope.resolve(WITHDRAWAL_MODULE)
  const created = await service.createWithdrawalRequests({
    order_display_id: body.order_display_id,
    order_id: orderMatch === "ok" ? order!.id : null,
    email,
    name: body.name,
    address: body.address || null,
    items_text: body.items_text || null,
    received_at: body.received_at ? new Date(body.received_at) : null,
    message: body.message || null,
    locale: body.locale || null,
    metadata: {
      order_match: orderMatch,
      user_agent: String(req.headers["user-agent"] ?? "").slice(0, 200),
    },
  })

  const withdrawal = JSON.parse(JSON.stringify(created))
  await sendMail(req.scope, {
    to: email,
    template: "withdrawal-ack",
    data: { locale: body.locale || "en", withdrawal },
    idempotency_key: `withdrawal-ack-${created.id}`,
  })
  await sendMail(req.scope, {
    to: shopInbox(),
    template: "withdrawal-notify",
    data: { locale: "fr-CH", withdrawal, order },
    idempotency_key: `withdrawal-notify-${created.id}`,
  })
  logger.info(`[withdrawal] ${created.id} · commande ${body.order_display_id} (${orderMatch})`)

  return res.status(201).json({ id: created.id, created_at: created.created_at })
}
