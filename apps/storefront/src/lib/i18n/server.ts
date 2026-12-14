import { cookies } from "next/headers"

import { translate, type TFunc } from "./core"

/**
 * Traducteur pour les composants serveur : lit le cookie `_medusa_locale`
 * (posée par le LocaleSwitcher, lisible client ET serveur).
 *
 *   const t = await getServerT()
 *   t("store.title")
 */
export async function getServerT(): Promise<TFunc> {
  let locale = "en-US"
  try {
    const cookieStore = await cookies()
    locale = cookieStore.get("_medusa_locale")?.value ?? "en-US"
  } catch {
    // Contexte sans requête (build statique) → anglais par défaut.
  }
  return (key, vars) => translate(locale, key, vars)
}

/** Variante synchrone quand la locale est déjà connue (props, contexte). */
export function serverT(locale: string | null | undefined): TFunc {
  return (key, vars) => translate(locale, key, vars)
}
