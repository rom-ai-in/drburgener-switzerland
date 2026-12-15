import { isEmpty } from "./isEmpty"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "en-US",
}: ConvertToLocaleParams) => {
  if (!currency_code || isEmpty(currency_code)) {
    return amount.toString()
  }

  // Lux format : montants entiers sans décimales (« CHF 460 »),
  // montants avec centimes sur 2 décimales (« CHF 620.60 »).
  // Séparateur de milliers suisse : espace insécable (« CHF 1 200 »),
  // identique aux textes éditoriaux — jamais la virgule anglo-saxonne.
  const whole = Number.isInteger(amount)
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency_code,
    minimumFractionDigits: minimumFractionDigits ?? (whole ? 0 : 2),
    maximumFractionDigits: maximumFractionDigits ?? (whole ? 0 : 2),
  })
    .formatToParts(amount)
    .map((part) => (part.type === "group" ? "\u00a0" : part.value))
    .join("")
}
