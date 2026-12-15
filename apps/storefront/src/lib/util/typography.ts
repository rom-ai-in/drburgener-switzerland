/**
 * Micro-typographie des libellés produits : l'unité reste collée à sa
 * valeur (« 30 ml », « 50 g ») — jamais « (30 » / « ml) » sur deux lignes.
 */
export const typo = (text?: string | null): string =>
  (text ?? "").replace(/(\d)\s+(ml|cl|l|g|mg|kg|oz|caps|pcs)\b/gi, "$1\u00a0$2")
