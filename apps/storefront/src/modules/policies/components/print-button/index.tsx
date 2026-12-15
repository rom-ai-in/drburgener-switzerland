"use client"

import { useT } from "@lib/i18n"
import { buttonVariants } from "@modules/common/components/ui"

/** Imprime la page (le modèle de formulaire reste seul à l'impression). */
export default function PrintButton() {
  const t = useT()
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={buttonVariants({ variant: "secondary", size: "medium", className: "print:hidden" })}
      data-testid="withdrawal-print"
    >
      {t("withdrawal.model.print")}
    </button>
  )
}
