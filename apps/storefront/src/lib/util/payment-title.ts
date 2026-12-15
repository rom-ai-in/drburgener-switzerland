import type { TFunc } from "@lib/i18n/core"
import { getPaymentInfo } from "@lib/constants"

/**
 * Libellé + description localisés d'un fournisseur de paiement Medusa.
 * Jamais de titre anglais brut : chaque fournisseur connu a ses clés
 * `checkout.pay.*` dans les 10 dictionnaires.
 */
export const paymentKind = (providerId?: string | null) => {
  if (!providerId) return "unknown"
  if (providerId === "pp_system_default") return "invoice"
  if (providerId.startsWith("pp_bank-transfer")) return "bankTransfer"
  if (providerId.startsWith("pp_stripe") || providerId.startsWith("pp_adyen") || providerId.startsWith("pp_medusa-payments"))
    return "card"
  if (providerId.startsWith("pp_paypal")) return "paypal"
  return "unknown"
}

export const paymentTitle = (t: TFunc, providerId?: string | null) => {
  const kind = paymentKind(providerId)
  if (kind !== "unknown") return t(`checkout.pay.${kind}`)
  return getPaymentInfo(providerId ?? undefined)?.title || providerId || ""
}

export const paymentDescription = (t: TFunc, providerId?: string | null) => {
  const kind = paymentKind(providerId)
  return kind !== "unknown" ? t(`checkout.pay.${kind}Desc`) : ""
}
