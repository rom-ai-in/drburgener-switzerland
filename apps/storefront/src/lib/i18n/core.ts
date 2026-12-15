/**
 * Noyau i18n — sans directive, utilisable côté serveur ET client.
 * Fallback systématique sur en-US pour toute clé manquante.
 */
import { dictionaries, type LocaleCode } from "./dictionaries"

export type TFunc = (
  key: string,
  vars?: Record<string, string | number>
) => string

/** Résout la langue de base d'un code BCP-47 (fr-FR → fr). */
const baseOf = (locale: string | null | undefined): string =>
  (locale ?? "en-US").split("-")[0].toLowerCase()

export function translate(
  locale: string | null | undefined,
  key: string,
  vars?: Record<string, string | number>
): string {
  const base = baseOf(locale)
  const dict = (dictionaries as Record<string, Record<string, string>>)[base]
  // Pluriel : clé `<key>_one` utilisée quand count === 1 (langues à
  // singulier/pluriel : en, fr, de, it, es, pt) ; sinon forme générale.
  const en = dictionaries.en as Record<string, string>
  const one =
    vars && Number(vars.count) === 1 ? dict?.[`${key}_one`] : undefined
  let value = one ?? dict?.[key] ?? en[key] ?? key

  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.split(`{${name}}`).join(String(replacement))
    }
  }
  return value
}

/**
 * Nom de catégorie localisé : clé `cat.<handle>` du dictionnaire
 * (Medusa ne résout PAS les traductions de catégories côté backend),
 * fallback sur le nom DB si la clé est absente.
 */
export function catName(
  t: TFunc,
  category: { handle: string; name: string }
): string {
  const key = `cat.${category.handle}`
  const value = t(key)
  return value === key ? category.name : value
}

export type { LocaleCode }
