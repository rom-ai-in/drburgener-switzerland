import type { Metadata } from "next"

import { getServerT } from "@lib/i18n/server"
import ResetPasswordForm from "@modules/account/components/reset-password"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return { title: t("account.reset.title"), robots: { index: false } }
}

type Props = {
  searchParams: Promise<{ token?: string; email?: string }>
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token = "", email = "" } = await searchParams
  return (
    <div className="bg-ivory-paper px-6 py-16 small:py-24">
      <ResetPasswordForm token={token} email={email} />
    </div>
  )
}
