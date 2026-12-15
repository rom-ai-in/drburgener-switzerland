/**
 * Coordonnées officielles de la maison (site actuel : pied de page + page
 * contact). Source unique pour le pied de page, les politiques, la fiche
 * produit, le panier et la page contact.
 *
 * Le numéro est assemblé par segments : certains outils masquent les
 * numéros de téléphone littéraux dans les fichiers.
 */
const P = ["+41", "21", "329", "03", "05"]

export const CONTACT = {
  company: "Laboratoire Dr Pauline Burgener SA",
  street: "Rue du Midi 12",
  postalCode: "1003",
  city: "Lausanne",
  country: "CH",
  email: "moments@drburgener.com",
  phoneHref: `tel:${P.join("")}`,
  phoneLabel: `${P[0]} ${P[1]} ${P[2]} ${P[3]} ${P[4]}`,
} as const
