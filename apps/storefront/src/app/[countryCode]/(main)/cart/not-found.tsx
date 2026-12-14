import { getServerT } from "@lib/i18n/server"
import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "404 | Dr Burgener Switzerland",
}

export default async function NotFound() {
  const t = await getServerT()

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center gap-6 px-8">
      <p className="font-display text-6xl font-light text-gold-soft">404</p>
      <h1 className="font-display text-3xl font-light text-ink">
        {t("notfound.title")}
      </h1>
      <p className="max-w-md text-center text-sm leading-relaxed text-ink-soft">
        {t("notfound.copy")}
      </p>
      <Link
        href="/"
        className="border-b border-ink pb-1 text-[0.7rem] uppercase tracking-[0.25em] text-ink transition-colors duration-200 hover:border-gold-soft hover:text-gold-deep"
      >
        {t("notfound.cta")}
      </Link>
    </div>
  )
}