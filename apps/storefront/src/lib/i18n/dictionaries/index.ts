import ar from "./ar"
import de from "./de"
import en from "./en"
import es from "./es"
import fr from "./fr"
import it from "./it"
import ja from "./ja"
import ko from "./ko"
import pt from "./pt"
import zh from "./zh"

export type LocaleCode =
  | "en"
  | "fr"
  | "de"
  | "it"
  | "es"
  | "pt"
  | "ja"
  | "zh"
  | "ko"
  | "ar"

/** Clés indexées par langue de base (fr-FR → fr). en = langue source. */
export const dictionaries: Record<LocaleCode, Record<string, string>> = {
  en,
  fr,
  de,
  it,
  es,
  pt,
  ja,
  zh,
  ko,
  ar,
}
