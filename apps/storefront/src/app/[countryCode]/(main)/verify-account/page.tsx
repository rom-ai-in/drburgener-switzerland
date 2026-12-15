import { Metadata } from "next"
import { Suspense } from "react"

import { getServerT } from "@lib/i18n/server"
import VerifyAccount from "@modules/account/components/verify-account"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: `${t("account.verify.title")} | Dr Burgener Switzerland`,
    description: t("account.verify.metaDescription"),
  }
}

export default async function VerifyAccountPage() {
  const t = await getServerT()
  return (
    <div className="w-full flex justify-center px-8 py-12">
      <Suspense
        fallback={
          <p className="text-sm text-ink-soft">
            {t("account.verify.verifying")}
          </p>
        }
      >
        <VerifyAccount />
      </Suspense>
    </div>
  )
}
