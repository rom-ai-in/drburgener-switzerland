import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import { getServerT } from "@lib/i18n/server"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("policies.privacy.title"),
    description: t("policies.privacy.metaDescription", { store: STORE_NAME }),
  }
}

export default async function PrivacyPage() {
  const t = await getServerT()
  return (
    <PolicyPage title={t("policies.privacy.title")}>
      <p>{t("policies.privacy.p1", { store: STORE_NAME })}</p>
      <p>{t("policies.privacy.p2")}</p>
    </PolicyPage>
  )
}
