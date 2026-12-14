import { getLocale } from "@lib/data/locale-actions"

const LOCALE_COOKIE = "_medusa_locale"

/**
 * Lecture client du cookie de locale (il est posé avec httpOnly:false, donc
 * lisible depuis JS). Évite d'appeler la server action getLocale() depuis le
 * navigateur : cet appel POST vers le serveur échoue silencieusement derrière
 * un reverse proxy / tunnel (validation d'origine Next.js) et bloque alors
 * tous les fetch sdk (Promise jamais résolue).
 */
function readClientLocale(): string | null {
  if (typeof document === "undefined") return null
  const match = document.cookie.match(
    new RegExp("(?:^|;\\s*)" + LOCALE_COOKIE + "=([^;]+)")
  )
  return match ? decodeURIComponent(match[1]) : null
}

export async function getLocaleHeader() {
  if (typeof document !== "undefined") {
    return { "x-medusa-locale": readClientLocale() } as const
  }
  const locale = await getLocale()
  return {
    "x-medusa-locale": locale,
  } as const
}
