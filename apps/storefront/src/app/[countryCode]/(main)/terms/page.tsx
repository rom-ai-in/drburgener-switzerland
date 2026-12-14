import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { getServerT } from "@lib/i18n/server"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Terms of service",
  description: `Terms that apply to purchases from ${STORE_NAME}.`,
}

export default async function TermsPage() {
  const t = await getServerT()
  return (
    <PolicyPage title={t("policies.terms.title")}>
      <p>{t("policies.terms.p1", { store: STORE_NAME })}</p>
      <p>{t("policies.terms.p2")}</p>
    </PolicyPage>
  )
}
