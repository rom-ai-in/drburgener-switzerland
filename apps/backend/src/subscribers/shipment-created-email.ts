import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { loadOrderForMail, orderLocale, sendMail } from "../lib/drb-mail"

/**
 * Expédition (gabarit « shipment ») : `shipment.created` porte l'id du
 * fulfillment ; la commande est retrouvée via le lien order ↔ fulfillment.
 */
export default async function shipmentCreatedEmail({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (data.no_notification) return
  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: fulfillments } = await query.graph({
      entity: "fulfillment",
      fields: [
        "id",
        "labels.tracking_number",
        "labels.tracking_url",
        "labels.label_url",
        "items.line_item_id",
        "items.title",
        "items.quantity",
        "order.id",
      ],
      filters: { id: data.id },
    })
    const fulfillment = fulfillments?.[0] as
      | (Record<string, unknown> & { order?: { id?: string } | null })
      | undefined
    let orderId = fulfillment?.order?.id
    if (!orderId) {
      const { data: links } = await query.graph({
        entity: "order_fulfillment",
        fields: ["order_id"],
        filters: { fulfillment_id: data.id },
      })
      orderId = (links?.[0] as { order_id?: string } | undefined)?.order_id
    }
    if (!fulfillment || !orderId) {
      logger.warn(`[mail] shipment.created ${data.id} : commande introuvable`)
      return
    }
    const order = await loadOrderForMail(container, orderId)
    if (!order?.email) return
    await sendMail(container, {
      to: order.email,
      template: "shipment",
      data: {
        locale: orderLocale(order),
        order,
        fulfillment: JSON.parse(JSON.stringify({ ...fulfillment, order: undefined })),
      },
      idempotency_key: `shipment-${data.id}`,
    })
  } catch (e) {
    logger.error(`[mail] e-mail d'expédition ${data.id} : ${(e as Error).message}`)
  }
}

export const config: SubscriberConfig = {
  event: "shipment.created",
}
