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
  let value = dict?.[key] ?? dictionaries.en[key] ?? key

  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.split(`{${name}}`).join(String(replacement))
    }
  }
  return value
}

export type { LocaleCode }
