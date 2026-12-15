import { Metadata } from "next"
import Link from "next/link"

import { getServerT } from "@lib/i18n/server"

export const metadata: Metadata = {
  title: "404 | Dr Burgener Switzerland",
}

/**
 * 404 racine — hors du layout [countryCode] : locale résolue par
 * getServerT (cookie → accept-language → en), tokens luxe.
 */
export default async function NotFound() {
  const t = await getServerT()
  return (
    <div className="content-container flex min-h-[60vh] flex-col items-center justify-center gap-y-6 py-24 text-center">
      <p className="t-eyebrow">404</p>
      <h1 className="t-page-title">{t("notfound.title")}</h1>
      <p className="max-w-md t-body">{t("notfound.copy")}</p>
      <Link href="/" className="t-link mt-4">
        {t("notfound.cta")}
      </Link>
    </div>
  )
}