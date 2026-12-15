/**
 * Outils partagés par les subscribers / routes qui envoient des e-mails
 * via le module Notification (fournisseur ./src/modules/drb-notification).
 */
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

import type { MailOrder } from "../modules/drb-notification/templates/order-data"

type Container = { resolve: (key: string) => any }

export const ORDER_MAIL_FIELDS = [
  "id",
  "display_id",
  "email",
  "created_at",
  "currency_code",
  "metadata",
  "customer_id",
  "total",
  "subtotal",
  "item_subtotal",
  "item_total",
  "shipping_subtotal",
  "shipping_total",
  "discount_subtotal",
  "discount_total",
  "tax_total",
  "items.id",
  "items.title",
  "items.subtitle",
  "items.product_title",
  "items.product_handle",
  "items.variant_title",
  "items.thumbnail",
  "items.quantity",
  "items.unit_price",
  "items.subtotal",
  "items.total",
  "shipping_address.*",
  "shipping_methods.name",
  "shipping_methods.amount",
  "payment_collections.payments.provider_id",
  "payment_collections.payments.data",
  "payment_collections.payment_sessions.provider_id",
  "payment_collections.payment_sessions.data",
  "payment_collections.payment_sessions.status",
  "customer.first_name",
  "customer.last_name",
  "customer.metadata",
]

/** Commande prête pour les gabarits (BigNumber → nombres via JSON). */
export async function loadOrderForMail(container: Container, id: string): Promise<MailOrder | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: "order",
    fields: ORDER_MAIL_FIELDS,
    filters: { id },
  })
  const order = data?.[0]
  return order ? (JSON.parse(JSON.stringify(order)) as MailOrder) : null
}

/** Langue : metadata de la commande → metadata du client → anglais. */
export function orderLocale(order: MailOrder): string {
  const fromOrder = order.metadata?.locale
  if (typeof fromOrder === "string" && fromOrder) return fromOrder
  const fromCustomer = order.customer?.metadata?.locale
  if (typeof fromCustomer === "string" && fromCustomer) return fromCustomer
  return "en"
}

export function shopInbox(): string {
  return process.env.MAIL_SHOP || "moments@drburgener.com"
}

/**
 * Envoie un e-mail via le module Notification. Ne lève jamais :
 * un e-mail raté est journalisé sans casser la requête / le workflow.
 */
export async function sendMail(
  container: Container,
  n: { to: string; template: string; data: Record<string, unknown>; idempotency_key?: string }
): Promise<boolean> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    const notification = container.resolve(Modules.NOTIFICATION)
    await notification.createNotifications({
      to: n.to,
      channel: "email",
      template: n.template,
      data: n.data,
      ...(n.idempotency_key ? { idempotency_key: n.idempotency_key } : {}),
    })
    return true
  } catch (e) {
    logger.error(`[mail] notification ${n.template} non envoyée : ${(e as Error).message}`)
    return false
  }
}
