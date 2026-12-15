"use client"

import { CONTACT } from "@lib/contact"
import { useT } from "@lib/i18n"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * « Une question ? » sous le bouton d'achat (LV : « Contacter un
 * conseiller ») : téléphone, e-mail et consultation de peau.
 */
export default function AdvisorLine() {
  const t = useT()
  return (
    <div className="mt-5 flex flex-col gap-y-2 border-t border-hairline pt-5" data-testid="pdp-advisor">
      <p className="t-meta">{t("pdp.advisor.title")}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <a href={CONTACT.phoneHref} className="t-link">
          {t("pdp.advisor.call")}
        </a>
        <a href={`mailto:${CONTACT.email}`} className="t-link">
          {t("pdp.advisor.write")}
        </a>
        <LocalizedClientLink href="/consultation" className="t-link">
          {t("pdp.advisor.consult")}
        </LocalizedClientLink>
      </div>
    </div>
  )
}
