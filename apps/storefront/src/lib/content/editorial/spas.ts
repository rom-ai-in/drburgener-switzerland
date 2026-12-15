import "server-only"

import { getEditorial, getEditorialSource } from "./index"
import { spaCountrySlug, spaSlug } from "./spa-slug"
import type { SpaDetail, SpaPartner } from "./types"

export type SpaEntry = SpaPartner & { slug: string; countrySlug: string }

/**
 * Attache `slug` + `countrySlug` aux partenaires d'une langue. Les fichiers
 * de langue sont assemblés depuis en.ts (mêmes rangs) : le slug du n° i est
 * calculé sur le n° i ANGLAIS (nom + ville anglais), donc identique dans les
 * 10 langues même quand la ville est traduite (Genève, Dubaï, Riyad…).
 */
export async function withSpaSlugs(partners: SpaPartner[]): Promise<SpaEntry[]> {
  const source = (await getEditorialSource()).maison.spas?.partners ?? []
  const aligned = source.length === partners.length
  if (!aligned) {
    console.error(
      `[spas] ${partners.length} partenaires localisés ≠ ${source.length} en anglais — slugs calculés sur la langue affichée`
    )
  }
  return partners.map((p, i) => {
    const en = aligned ? source[i] : p
    return { ...p, slug: spaSlug(en), countrySlug: spaCountrySlug(en.country) }
  })
}

/** Partenaires de la langue courante (avec slugs) + contenu éditorial chargé. */
export async function getSpaPartners() {
  const { content, locale } = await getEditorial()
  const partners = await withSpaSlugs(content.maison.spas?.partners ?? [])
  return { content, locale, partners }
}

/** Slugs (source anglaise) — sitemap, generateStaticParams. */
export async function listSpaSlugs(): Promise<string[]> {
  const source = (await getEditorialSource()).maison.spas?.partners ?? []
  return source.map(spaSlug)
}

const DETAIL_LOADERS: Record<string, () => Promise<{ default: Record<string, SpaDetail> }>> = {
  en: () => import("./spa-details/en"),
  fr: () => import("./spa-details/fr"),
}

/**
 * Texte long du site d'origine pour la langue de base demandée. N'existe
 * qu'en anglais et en français : les autres langues reçoivent `null` (jamais
 * de repli anglais — la page n'affiche alors que la description traduite).
 */
export async function getSpaDetail(locale: string, slug: string): Promise<SpaDetail | null> {
  const load = DETAIL_LOADERS[locale.toLowerCase().split("-")[0]]
  if (!load) return null
  return (await load()).default[slug] ?? null
}
