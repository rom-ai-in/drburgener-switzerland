import { getServerT } from "@lib/i18n/server"
import { Metadata } from "next"
import Link from "next/link"
import ExploreUniverses from "@modules/catalog/components/explore-universes"

export const metadata: Metadata = {
  title: "404 | Dr Burgener Switzerland",
}

export default async function NotFound() {
  const t = await getServerT()

  return (
    <div className="content-container pb-16 small:pb-24">
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-y-6 py-24 text-center">
        <p className="t-eyebrow">404</p>
        <h1 className="t-page-title">{t("notfound.title")}</h1>
        <p className="max-w-md t-body">{t("notfound.copy")}</p>
        <Link href="/" className="t-link mt-4">
          {t("notfound.cta")}
        </Link>
      </div>
      <ExploreUniverses />
    </div>
  )
}
