import { Metadata } from "next"

import { CONTACT } from "@lib/contact"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("legal.metaTitle"),
    description: t("legal.metaDescription"),
  }
}

/**
 * Mentions légales / Impressum.
 * TODO(Maison) : numéro IDE/UID (CHE-…) et numéro de TVA à fournir par la
 *   Maison — volontairement absents de la page tant qu'ils ne sont pas confirmés.
 * TODO(Maison) : hébergement — à compléter (hébergeur, adresse) ; omis de la page.
 * TODO(juridique) : pour la mise sur le marché UE, le règlement (CE)
 *   n° 1223/2009 art. 4 §1 exige une personne responsable ÉTABLIE DANS L'UE ;
 *   la société suisse ne peut l'être seule — désigner un représentant UE puis
 *   mettre à jour la section « Personne responsable ».
 * Fabrication en Suisse : page « Our Laboratory » du site d'origine
 *   (« produced in our laboratory in Switzerland »).
 */
export default async function LegalNoticePage() {
  const t = await getServerT()
  const email = (
    <a href={`mailto:${CONTACT.email}`} className="t-link normal-case tracking-normal">
      {CONTACT.email}
    </a>
  )

  const H2 = ({ children }: { children: React.ReactNode }) => (
    <h2 className="t-block-title mt-8">{children}</h2>
  )
  const Address = () => (
    <address className="panel-quiet not-italic leading-7 text-ink">
      <strong className="font-medium">{CONTACT.company}</strong>
      <br />
      {CONTACT.street}
      <br />
      {CONTACT.postalCode} {CONTACT.city}
      <br />
      {t("contact.switzerland")}
    </address>
  )

  return (
    <PolicyPage title={t("legal.title")}>
      <H2>{t("legal.publisher.title")}</H2>
      <p>{t("legal.publisher.p1")}</p>
      <Address />
      <dl className="grid grid-cols-1 gap-x-8 gap-y-2 xsmall:grid-cols-[auto_1fr]">
        <dt className="t-label pt-1">{t("legal.contact.email")}</dt>
        <dd>{email}</dd>
        <dt className="t-label pt-1">{t("legal.contact.phone")}</dt>
        <dd>
          <a href={CONTACT.phoneHref} className="t-link normal-case tracking-normal">
            {CONTACT.phoneLabel}
          </a>
        </dd>
      </dl>

      <H2>{t("legal.ip.title")}</H2>
      <p>{t("legal.ip.p1")}</p>
      <p>{t("legal.ip.p2")}</p>

      <H2>{t("legal.cosmetic.title")}</H2>
      <h3 className="t-item-title">{t("legal.cosmetic.rp.title")}</h3>
      <p>{t("legal.cosmetic.rp.p1")}</p>
      <Address />
      <p>{t("legal.cosmetic.made")}</p>

      <h3 className="t-item-title mt-4">{t("legal.cosmetic.vigilance.title")}</h3>
      <p>{t("legal.cosmetic.vigilance.p1", { email: CONTACT.email })}</p>

      <h3 className="t-item-title mt-4">{t("legal.cosmetic.warnings.title")}</h3>
      <ul className="flex flex-col gap-y-2">
        {(["l1", "l2", "l3", "l4"] as const).map((k) => (
          <li key={k} className="flex items-start gap-x-3">
            <span className="mt-3.5 h-px w-3 shrink-0 bg-gold-deep" aria-hidden="true" />
            {t(`legal.cosmetic.warnings.${k}`)}
          </li>
        ))}
      </ul>
      <p>{t("legal.cosmetic.pao")}</p>

      <H2>{t("legal.liability.title")}</H2>
      <p>{t("legal.liability.p1")}</p>
      <p>{t("legal.liability.p2")}</p>

      <H2>{t("legal.data.title")}</H2>
      <p>{t("legal.data.p1")}</p>
      <p className="flex flex-wrap gap-x-8 gap-y-2">
        <LocalizedClientLink href="/privacy" className="t-link">
          {t("footer.privacy")}
        </LocalizedClientLink>
        <LocalizedClientLink href="/terms" className="t-link">
          {t("footer.terms")}
        </LocalizedClientLink>
        <LocalizedClientLink href="/withdrawal" className="t-link">
          {t("withdrawal.footerLink")}
        </LocalizedClientLink>
      </p>
    </PolicyPage>
  )
}
