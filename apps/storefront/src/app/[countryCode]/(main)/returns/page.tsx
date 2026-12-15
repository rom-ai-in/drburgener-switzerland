import { Metadata } from "next"

import { CONTACT } from "@lib/contact"
import { getServerT } from "@lib/i18n/server"
import RichContact from "@modules/policies/components/rich-contact"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("policies.returns.title"),
    description: t("policies.returns.metaDescription"),
  }
}

/**
 * Politique de retour officielle de la maison (page « Expédition et
 * retours » du site actuel) : pas de reprise des produits ouverts ou
 * utilisés, retour exceptionnel sur autorisation (RMA), frais à la charge
 * du client.
 */
export default async function ReturnsPage() {
  const t = await getServerT()
  const email = (
    <a href={`mailto:${CONTACT.email}`} className="t-link normal-case tracking-normal">
      {CONTACT.email}
    </a>
  )
  const phone = (
    <a href={CONTACT.phoneHref} className="t-link normal-case tracking-normal">
      {CONTACT.phoneLabel}
    </a>
  )
  return (
    <PolicyPage title={t("policies.returns.title")}>
      <p>{t("policies.returns.p1")}</p>
      <p>{t("policies.returns.p2")}</p>
      <p>{t("policies.returns.p3")}</p>
      <p>
        <RichContact text={t("policies.returns.p4")} email={email} phone={phone} />
      </p>
    </PolicyPage>
  )
}
