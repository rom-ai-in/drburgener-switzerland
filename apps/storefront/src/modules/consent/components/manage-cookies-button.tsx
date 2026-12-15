"use client"

import { useT } from "@lib/i18n"
import { openConsentPreferences } from "@lib/consent/store"

/** Lien « Gérer les cookies » (pied de page) — rouvre les préférences. */
export default function ManageCookiesButton({ className }: { className?: string }) {
  const t = useT()
  return (
    <button
      type="button"
      onClick={openConsentPreferences}
      aria-haspopup="dialog"
      className={className}
      data-testid="consent-manage"
    >
      {t("consent.manage")}
    </button>
  )
}
