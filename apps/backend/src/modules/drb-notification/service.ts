import { AbstractNotificationProviderService } from "@medusajs/framework/utils"
import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"

import { renderEmail } from "./templates"
import { deliver } from "./transport"

type Options = { from?: string; reply_to?: string }

/**
 * Fournisseur e-mail Dr Burgener (canal « email »).
 * Rend le gabarit (`notification.template` + `notification.data`) puis l'envoie
 * via Resend (RESEND_API_KEY) ou l'écrit dans l'outbox locale.
 * Ne lève jamais : un e-mail raté ne doit pas faire échouer la commande.
 */
class DrbNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "drb-mail"

  protected logger_: Logger
  protected options_: Options

  constructor({ logger }: { logger: Logger }, options: Options = {}) {
    super()
    this.logger_ = logger
    this.options_ = options
  }

  async send(notification: ProviderSendNotificationDTO): Promise<ProviderSendNotificationResultsDTO> {
    try {
      const data = (notification.data ?? {}) as Record<string, unknown>
      const rendered =
        notification.content?.html && notification.content?.subject
          ? {
              subject: notification.content.subject,
              html: notification.content.html,
              text: notification.content.text ?? "",
              lang: String(data.locale ?? "en"),
            }
          : renderEmail(notification.template, data, this.logger_)

      return await deliver(
        {
          to: notification.to,
          from: notification.from || this.options_.from || process.env.MAIL_FROM,
          replyTo: this.options_.reply_to || process.env.MAIL_REPLY_TO || process.env.MAIL_SHOP || "moments@drburgener.com",
          subject: rendered.subject,
          html: rendered.html,
          text: rendered.text,
          template: notification.template,
          lang: rendered.lang,
        },
        this.logger_
      )
    } catch (e) {
      this.logger_.error(`[mail] rendu/envoi impossible (${notification.template}) : ${(e as Error).message}`)
      return {}
    }
  }
}

export default DrbNotificationProviderService
