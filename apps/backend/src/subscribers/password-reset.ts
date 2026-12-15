import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

import { sendMail } from "../lib/drb-mail"

/**
 * Mot de passe oublié : Medusa émet `auth.password_reset` avec un jeton
 * à usage unique (15 min). L'e-mail « password-reset » part via le module
 * Notification (Resend ou outbox locale) ; le lien reste aussi journalisé.
 *
 * Langue / pays du lien : `metadata` du POST /auth/customer/emailpass/reset-password
 * ({ identifier, metadata: { locale: "fr-FR", country_code: "ch" } }),
 * sinon customer.metadata.locale, sinon anglais.
 */
export default async function passwordResetHandler({
  event: { data },
  container,
}: SubscriberArgs<{
  entity_id: string
  token: string
  actor_type: string
  metadata?: Record<string, unknown>
}>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  if (data.actor_type !== "customer") return

  const meta = data.metadata ?? {}
  let locale = typeof meta.locale === "string" ? meta.locale : ""
  let name = ""
  try {
    const customers = container.resolve(Modules.CUSTOMER)
    const [customer] = await customers.listCustomers({ email: data.entity_id }, { take: 1 })
    if (customer) {
      name = [customer.first_name, customer.last_name].filter(Boolean).join(" ")
      const cl = (customer.metadata as Record<string, unknown> | null)?.locale
      if (!locale && typeof cl === "string") locale = cl
    }
  } catch {
    // client introuvable : e-mail générique
  }

  const cc =
    typeof meta.country_code === "string" && /^[a-z]{2}$/i.test(meta.country_code)
      ? meta.country_code.toLowerCase()
      : "ch"
  const storefront = (process.env.STOREFRONT_URL || "http://localhost:8000").replace(/\/+$/, "")
  const url = `${storefront}/${cc}/reset-password?token=${encodeURIComponent(
    data.token
  )}&email=${encodeURIComponent(data.entity_id)}`

  await sendMail(container, {
    to: data.entity_id,
    template: "password-reset",
    data: { url, locale: locale || "en", name },
  })
  logger.info(`[password-reset] lien de réinitialisation pour ${data.entity_id} : ${url}`)
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
}
