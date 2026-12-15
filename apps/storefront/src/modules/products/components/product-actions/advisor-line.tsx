"use client"

import { useT } from "@lib/i18n"
import AdvisorContact from "@modules/common/components/advisor-contact"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * « Besoin d'aide ? » sous le bouton d'achat (LV : « Contacter un
 * conseiller ») : composant partagé AdvisorContact (téléphone, WhatsApp,
 * e-mail) + consultation de peau. Un seul bloc conseiller sur la fiche.
 */
export default function AdvisorLine() {
  const t = useT()
  return (
    <div
      className="mt-5 flex flex-col gap-y-1 border-t border-hairline pt-4"
      data-testid="pdp-advisor"
    >
      <AdvisorContact variant="compact" />
      <LocalizedClientLink href="/consultation" className="t-link self-start">
        {t("pdp.advisor.consult")}
      </LocalizedClientLink>
    </div>
  )
}
