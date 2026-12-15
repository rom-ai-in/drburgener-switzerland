import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

import { sendMail } from "../lib/drb-mail"

/**
 * Bienvenue (gabarit « welcome ») — uniquement pour les comptes créés
 * (has_account), pas pour les clients invités du checkout.
 * Langue : customer.metadata.locale (repli anglais).
 */
export default async function customerCreatedEmail({ event: { data }, container }: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  try {
    const customers = container.resolve(Modules.CUSTOMER)
    const customer = await customers.retrieveCustomer(data.id)
    if (!customer?.email || !customer.has_account) return
    const meta = (customer.metadata ?? {}) as Record<string, unknown>
    await sendMail(container, {
      to: customer.email,
      template: "welcome",
      data: {
        locale: typeof meta.locale === "string" ? meta.locale : "en",
        country_code: typeof meta.country_code === "string" ? meta.country_code : "ch",
        first_name: customer.first_name ?? "",
        last_name: customer.last_name ?? "",
      },
      idempotency_key: `welcome-${customer.id}`,
    })
  } catch (e) {
    logger.error(`[mail] e-mail de bienvenue ${data.id} : ${(e as Error).message}`)
  }
}

export const config: SubscriberConfig = {
  event: "customer.created",
}
