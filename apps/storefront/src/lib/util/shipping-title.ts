import type { TFunc } from "@lib/i18n/core"

type OptionLike = {
  name?: string | null
  type?: { code?: string | null } | null
}

const KNOWN = new Set(["standard_ch", "express_ch", "standard", "express"])

// Les commandes ne conservent que le NOM de la méthode (snapshot) :
// correspondance nom DB → code pour les traduire aussi.
const BY_NAME: Record<string, string> = {
  "Livraison Suisse — offerte": "standard_ch",
  "Express Suisse": "express_ch",
  "Standard Shipping": "standard",
  "Express Shipping": "express",
}

const codeOf = (option: OptionLike) =>
  option.type?.code || BY_NAME[option.name ?? ""] || ""

/**
 * Nom + délai localisés d'une option de livraison Medusa. Le nom DB
 * (saisi dans une seule langue) n'est qu'un repli : les options connues
 * sont traduites via `checkout.ship.<code>` dans les 10 dictionnaires.
 */
export const shippingOptionTitle = (t: TFunc, option: OptionLike) => {
  const code = codeOf(option)
  return KNOWN.has(code) ? t(`checkout.ship.${code}`) : option.name ?? ""
}

export const shippingOptionDescription = (t: TFunc, option: OptionLike) => {
  const code = codeOf(option)
  return KNOWN.has(code) ? t(`checkout.ship.${code}Desc`) : ""
}
