/**
 * Slugs des spas partenaires — fonctions PURES, sans import (exécutables
 * telles quelles par Node pour les scripts de génération : détails spa,
 * redirections legacy). Source de vérité unique des URL
 * `/[countryCode]/maison/spas/<slug>`.
 *
 * Stratégie : le slug est calculé depuis la liste ANGLAISE (`en.ts`,
 * `maison.spas.partners`), jamais depuis la langue affichée ; les 10 fichiers
 * de langue sont assemblés depuis en.ts par substitution de littéraux, donc
 * le partenaire n° i est le même dans toutes les langues → même slug ×10.
 * Aucun champ `slug` n'est écrit dans les fichiers de langue.
 */

/** ASCII kebab-case : « Bürgenstock Hotel & Alpine Spa » → « burgenstock-hotel-alpine-spa ». */
export function kebab(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’'`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/**
 * nom + ville, sans répéter les mots de la ville déjà présents dans le nom :
 * (« Waldorf Astoria », « Osaka ») → « waldorf-astoria-osaka » ;
 * (« Six Senses Crans-Montana », « Crans-Montana ») → « six-senses-crans-montana » ;
 * (« Core Social Wellness Club », « Jeddah » | « Riyadh ») → deux slugs distincts.
 */
export function spaSlug(partner: { name: string; city: string }): string {
  const name = kebab(partner.name)
  const words = new Set(name.split("-"))
  const extra = kebab(partner.city)
    .split("-")
    .filter((w) => w && !words.has(w))
  return [name, ...extra].filter(Boolean).join("-")
}

/** Pays (libellé anglais) → paramètre `?country=` de /maison/spas. */
export const spaCountrySlug = (countryEn: string): string => kebab(countryEn)
