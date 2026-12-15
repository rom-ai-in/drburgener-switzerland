import { resolveLocale } from "@lib/i18n/server"

import type { EditorialContent } from "./types"

type Loader = () => Promise<{ default: EditorialContent }>

/**
 * Chargeurs par langue de base (fr-FR → fr). Une langue absente retombe
 * sur l'anglais — jamais de page vide.
 */
const LOADERS: Record<string, Loader> = {
  en: () => import("./en"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  it: () => import("./it"),
  es: () => import("./es"),
  pt: () => import("./pt"),
  ar: () => import("./ar"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
  ko: () => import("./ko"),
}

export async function getEditorial(): Promise<{
  content: EditorialContent
  locale: string
}> {
  const locale = await resolveLocale()
  const base = locale.toLowerCase().split("-")[0]
  const load = LOADERS[base] ?? LOADERS.en
  return { content: (await load()).default, locale }
}

/** Contenu anglais — source de vérité des slugs (generateStaticParams, sitemap). */
export async function getEditorialSource(): Promise<EditorialContent> {
  return (await LOADERS.en()).default
}
