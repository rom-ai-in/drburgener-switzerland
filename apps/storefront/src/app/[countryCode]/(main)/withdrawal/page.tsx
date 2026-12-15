import { Metadata } from "next"

import { CONTACT } from "@lib/contact"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PrintButton from "@modules/policies/components/print-button"
import WithdrawalForm from "@modules/policies/components/withdrawal-form"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("withdrawal.metaTitle"),
    description: t("withdrawal.metaDescription"),
  }
}

/**
 * Droit de rétractation — directive 2011/83/UE (art. 9 à 16) :
 * informations type (annexe I(A)), exception hygiène (art. 16 e),
 * formulaire en ligne (art. 11 §3 : accusé de réception sur support durable)
 * et modèle de formulaire de rétractation imprimable (annexe I(B)).
 * Clients en Suisse : politique de retour de la Maison (/returns).
 */
export default async function WithdrawalPage() {
  const t = await getServerT()
  const address = `${CONTACT.street}, ${CONTACT.postalCode} ${CONTACT.city}, ${t("contact.switzerland")}`
  const vars = { company: CONTACT.company, address, email: CONTACT.email }

  const H2 = ({ children, id }: { children: React.ReactNode; id?: string }) => (
    <h2 id={id} className="t-block-title mt-8 scroll-mt-32 print:mt-0">
      {children}
    </h2>
  )

  return (
    <PolicyPage title={t("withdrawal.title")}>
      {/* impression : seul le modèle de formulaire (annexe I(B)) sort */}
      <style>{`@media print { header, footer, nav, [data-print-hide] { display: none !important; } }`}</style>

      <div data-print-hide className="flex flex-col gap-6">
        <p className="text-base leading-7 text-ink">{t("withdrawal.intro")}</p>
        <nav aria-label={t("withdrawal.title")} className="flex flex-wrap gap-x-8 gap-y-2">
          <a href="#online-form" className="t-link">
            {t("withdrawal.form.title")}
          </a>
          <a href="#model-form" className="t-link">
            {t("withdrawal.model.title")}
          </a>
        </nav>

        <H2>{t("withdrawal.right.title")}</H2>
        <p>{t("withdrawal.right.p1")}</p>
        <p>{t("withdrawal.right.p2")}</p>
        <p>{t("withdrawal.right.p3", vars)}</p>
        <p>{t("withdrawal.right.p4")}</p>
        <p>{t("withdrawal.right.p5")}</p>

        <H2>{t("withdrawal.effects.title")}</H2>
        <p>{t("withdrawal.effects.p1")}</p>
        <p>{t("withdrawal.effects.p2")}</p>
        <p>{t("withdrawal.effects.p3")}</p>
        <p>{t("withdrawal.effects.p4", vars)}</p>
        <p>{t("withdrawal.effects.p5")}</p>
        <p>{t("withdrawal.effects.p6")}</p>

        <H2>{t("withdrawal.exception.title")}</H2>
        <p>{t("withdrawal.exception.p1")}</p>

        <H2>{t("withdrawal.swiss.title")}</H2>
        <p>{t("withdrawal.swiss.p1")}</p>
        <p>
          <LocalizedClientLink href="/returns" className="t-link">
            {t("withdrawal.swiss.link")}
          </LocalizedClientLink>
        </p>

        <H2 id="online-form">{t("withdrawal.form.title")}</H2>
        <p>{t("withdrawal.form.intro")}</p>
        <div className="mt-2">
          <WithdrawalForm />
        </div>
      </div>

      <section aria-labelledby="model-form" className="mt-8 flex flex-col gap-6 print:mt-0">
        <div className="flex flex-col gap-4 xsmall:flex-row xsmall:items-end xsmall:justify-between">
          <h2 id="model-form" className="t-block-title scroll-mt-32">
            {t("withdrawal.model.title")}
          </h2>
          <PrintButton />
        </div>
        <div className="panel flex flex-col gap-5 text-body leading-7 text-ink" data-testid="withdrawal-model">
          <p className="t-meta">{t("withdrawal.model.note")}</p>
          <p>
            — {t("withdrawal.model.to")} {CONTACT.company}, {address}, {CONTACT.email}
          </p>
          <p>— {t("withdrawal.model.l1")}</p>
          {(["l2", "l3", "l4", "l5", "l6"] as const).map((k) => (
            <p key={k} className="flex flex-col gap-y-3">
              <span>— {t(`withdrawal.model.${k}`)}</span>
              <span className="block h-px w-full bg-hairline" aria-hidden="true" />
            </p>
          ))}
          <p className="t-meta">{t("withdrawal.model.footnote")}</p>
        </div>
      </section>
    </PolicyPage>
  )
}
