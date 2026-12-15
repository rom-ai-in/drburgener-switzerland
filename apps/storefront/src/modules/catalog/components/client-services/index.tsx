import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const PHONE = "+41213290305"
const PHONE_LABEL = "+41 21 329 03 05"
const EMAIL = "moments@drburgener.com"

/**
 * « Nous pouvons vous aider » (LV : « May we help you? ») — conseil de peau,
 * conseillers joignables, livraison & retours. Fin de page catalogue / PDP.
 */
export default async function ClientServices() {
  const t = await getServerT()
  const blocks = [
    {
      title: t("plp.help.consult"),
      copy: t("plp.help.consultCopy"),
      cta: (
        <LocalizedClientLink href="/consultation" className="t-link">
          {t("plp.help.consultCta")}
        </LocalizedClientLink>
      ),
    },
    {
      title: t("plp.help.advisor"),
      copy: t("plp.help.advisorCopy"),
      cta: (
        <span className="flex flex-col items-start gap-y-1">
          <a href={`tel:${PHONE}`} className="t-link">
            {PHONE_LABEL}
          </a>
          <a href={`mailto:${EMAIL}`} className="t-link">
            {t("help.contact")}
          </a>
        </span>
      ),
    },
    {
      title: t("plp.help.delivery"),
      copy: t("plp.help.deliveryCopy"),
      cta: (
        <LocalizedClientLink href="/shipping" className="t-link">
          {t("plp.help.deliveryCta")}
        </LocalizedClientLink>
      ),
    },
  ]
  return (
    <section className="panel-quiet" data-testid="client-services">
      <h2 className="t-block-title">{t("plp.help.title")}</h2>
      <div className="mt-8 grid grid-cols-1 gap-8 small:grid-cols-3 small:gap-12">
        {blocks.map((b) => (
          <div key={b.title} className="flex flex-col items-start gap-y-3">
            <p className="t-label text-ink">{b.title}</p>
            <p className="t-body max-w-sm">{b.copy}</p>
            {b.cta}
          </div>
        ))}
      </div>
    </section>
  )
}
