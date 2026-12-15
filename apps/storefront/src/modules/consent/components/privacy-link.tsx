"use client"

import { useParams } from "next/navigation"

import { useT } from "@lib/i18n"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Lien vers /privacy. Hors segment [countryCode] (404 racine), repli sur un
 * lien simple : le middleware ajoute le pays.
 */
export default function PrivacyLink({ className }: { className?: string }) {
  const t = useT()
  const params = useParams()
  const label = t("footer.privacy")
  if (!params?.countryCode) {
    return (
      <a href="/privacy" className={className}>
        {label}
      </a>
    )
  }
  return (
    <LocalizedClientLink href="/privacy" className={className}>
      {label}
    </LocalizedClientLink>
  )
}
