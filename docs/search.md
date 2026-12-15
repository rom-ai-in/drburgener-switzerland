# Recherche globale — Meilisearch (sémantique + texte)

Overlay du header (résultats à la frappe) et page `/[cc]/search` (Entrée).
Le listing `/store` (facettes, prix) reste sur l'index Postgres natif de Medusa.

## Briques
- **Meilisearch 1.60** (MIT) — `infra/meilisearch/docker-compose.yml`.
  Embeddings calculés par Meilisearch lui-même (`source: huggingFace`,
  `intfloat/multilingual-e5-small`, CPU) : aucun service d'IA à part.
- **Backend** `apps/backend/src/lib/meilisearch/` : réglages d'index
  (synonymes métier FR/EN/DE/IT/ES, mots vides, langues par champ,
  embedder) + sync. Mise à jour automatique :
  - `subscribers/meilisearch-product-sync.ts` — produit / variante / prix /
    catégorie / traduction → réindexation regroupée (3 s) ;
  - `jobs/meilisearch-reindex.ts` — filet de sécurité toutes les 30 min ;
  - manuel : `pnpm exec medusa exec ./src/scripts/meilisearch-reindex.ts`.
- **Storefront** `lib/search/catalog-search.ts` (serveur uniquement, clé de
  recherche jamais exposée au navigateur) → `GET /api/search` (overlay) et la
  page `/search` (ids → fiches Medusa : prix de la région, traductions).

## Requête
Un seul `multiSearch`, trois branches fusionnées :
1. nom + catégories (fautes de frappe, synonymes, préfixe en cours de saisie) ;
2. descriptions dans la langue du visiteur (+ EN/FR) ;
3. sémantique (`query: …`) — retenue seulement si elle se détache du bruit
   de fond de la requête (médiane + 0,018) : une requête absurde ne renvoie rien.
Les deux branches texte utilisent `matchingStrategy: frequency`.
Si Meilisearch est injoignable, retour automatique sur la recherche Medusa.

## Variables
- backend : `MEILI_HOST`, `MEILI_ADMIN_KEY` (clé limitée à l'index
  `drb_products` : documents/indexes/settings/tasks.get)
- storefront (serveur) : `MEILI_HOST`, `MEILI_SEARCH_KEY` (action `search`
  sur `drb_products` uniquement)
- optionnel : `MEILI_PRODUCT_INDEX` (défaut `drb_products`)

## Régler la pertinence
- vocabulaire client → `SYNONYM_GROUPS` dans `settings.ts`, puis réindexer ;
- seuils / poids → constantes en tête de `catalog-search.ts` ;
- banc d'essai : 36 requêtes réelles (« quelque chose pour les cernes »,
  « crème solaire », « Augenringe », « zzzqqq »…) via `/api/search`.
