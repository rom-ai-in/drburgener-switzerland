import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

import { CONTACT_REQUEST_MODULE } from "../modules/contact-request"
import type ContactRequestModuleService from "../modules/contact-request/service"
import { TOPIC_INBOX, type ContactTopic } from "../modules/contact-request/topics"

/**
 * Nouvelle demande du formulaire guidé : avertit la boîte du sujet et
 * accuse réception au client dès qu'un fournisseur e-mail (module
 * Notification : Resend, Brevo…) est branché. En attendant, la demande
 * est en base (GET /admin/contact-requests) et journalisée.
 */
export default async function contactRequestCreated({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve("logger")
  const service: ContactRequestModuleService = container.resolve(CONTACT_REQUEST_MODULE)
  const request = await service.retrieveContactRequest(data.id)
  const inbox = TOPIC_INBOX[request.topic as ContactTopic] ?? TOPIC_INBOX.other

  try {
    const notification = container.resolve("notification") as any
    await notification.createNotifications([
      {
        to: inbox,
        channel: "email",
        template: "contact-request-internal",
        data: { request },
      },
      {
        to: request.email,
        channel: "email",
        template: "contact-request-acknowledgement",
        data: { request },
      },
    ])
  } catch {
    // Pas de fournisseur e-mail : la demande reste consultable en base.
  }

  logger.info(
    `[contact] ${request.reference} · ${request.topic} · ${request.first_name} ${request.last_name} <${request.email}> → ${inbox}`
  )
}

export const config: SubscriberConfig = {
  event: "contact_request.created",
}
