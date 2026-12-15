import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

/**
 * Mot de passe oublié : Medusa émet `auth.password_reset` avec un jeton
 * à usage unique. Tant qu'aucun fournisseur e-mail n'est branché
 * (module Notification : Resend / SendGrid…), le lien est journalisé —
 * le flux storefront `/[cc]/reset-password?token=…&email=…` est complet.
 */
export default async function passwordResetHandler({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; token: string; actor_type: string }>) {
  const logger = container.resolve("logger")
  if (data.actor_type !== "customer") return

  const storefront = process.env.STOREFRONT_URL || "http://localhost:8000"
  const url = `${storefront}/ch/reset-password?token=${encodeURIComponent(
    data.token
  )}&email=${encodeURIComponent(data.entity_id)}`

  try {
    const notification = container.resolve("notification") as any
    await notification.createNotifications({
      to: data.entity_id,
      channel: "email",
      template: "password-reset",
      data: { url },
    })
  } catch {
    // Pas de fournisseur e-mail configuré : lien journalisé pour la démo.
  }
  logger.info(`[password-reset] lien de réinitialisation pour ${data.entity_id} : ${url}`)
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
}
