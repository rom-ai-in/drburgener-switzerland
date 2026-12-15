import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { loadOrderForMail, orderLocale, sendMail } from "../lib/drb-mail"

/**
 * Confirmation de commande (gabarit « order-confirmation ») dans la langue
 * du client (order.metadata.locale, copié du panier à la complétion).
 */
export default async function orderPlacedEmail({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    const order = await loadOrderForMail(container, data.id)
    if (!order?.email) {
      logger.warn(`[mail] order.placed ${data.id} : commande introuvable ou sans e-mail`)
      return
    }
    await sendMail(container, {
      to: order.email,
      template: "order-confirmation",
      data: { locale: orderLocale(order), order },
      idempotency_key: `order-confirmation-${order.id}`,
    })
  } catch (e) {
    logger.error(`[mail] confirmation de commande ${data.id} : ${(e as Error).message}`)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
