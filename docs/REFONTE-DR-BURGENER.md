# Refonte Dr Burgener Switzerland — Dossier technique

> Stack e-commerce open source de pointe : **Medusa v2 + PostgreSQL + Redis + Next.js**.
> Document de référence : inventaire, architecture, SEO, i18n, déploiement, roadmap.

---

## 1. Audit de l'existant (drburgener.com)

**Stack live analysée :** WordPress 7.2 + thème Flatsome + WooCommerce + WPML 5.4.2 + Elementor 4.4.3 + RankMath. Police Jost.

**Empreinte SEO (sitemaps) :** 7 sitemaps — posts (134), pages (67), products (118), featured_item (83), category (11), product_cat (90), featured_item_category (35).

**Parcours utilisateurs inventoriés :**
- Accueil (EN/FR), Shop / grille produits, Pages produit (PDP), Collections.
- Marque : Clinic (B-Medic), Haute Couture, Our Laboratory, Contact.
- Découverte : Spas, Rituals (par type de peau), Recommandations.
- E-commerce : Cart, Checkout, Compte client, Wishlists.
- i18n : EN/FR natives + WPML (étendre au JP, ZH-Hans, AR…).

**Marque / positionnement :** Dr Burgener Switzerland — fondée en 1994 par Dr Pauline Burgener, héritage Lausanne 1955. Clinique B-Medic (12 rue du Midi, Lausanne). « Swiss Made », responsible beauty, longevity skincare. Livraison gratuite > CHF 1 000 ; consultations > CHF 3 000.

**Catalogue réel migré :** 19 produits (TIME RENEW, Rose de Caroline, My Skin Collection, Vita C Pearls, Haute Couture, The Essentials) avec prix CHF réels et descriptions EN/FR.

---

## 2. Architecture de la nouvelle stack

```
┌─────────────────────────────────────────────────────────────┐
│  STOREFRONT  Next.js (App Router) + Tailwind — port 8000     │
│  Design luxe : Cormorant Garamond + Jost, palette ivoire/or  │
│  i18n par [countryCode], SEO metadata + JSON-LD              │
└───────────────────────────┬─────────────────────────────────┘
                            │ REST (x-publishable-api-key)
┌───────────────────────────▼─────────────────────────────────┐
│  BACKEND  Medusa v2 (Node) — port 9000                        │
│  Products / Orders / Customers / Pricing / Fulfillment        │
│  Régions : Europe (EUR) + Switzerland (CHF)                   │
└──────────────┬─────────────────────────────┬────────────────┘
               │                             │
     ┌─────────▼─────────┐         ┌─────────▼─────────┐
     │  PostgreSQL 16    │         │  Redis 7          │
     │  (données)        │         │  (cache/eventbus) │
     └───────────────────┘         └───────────────────┘
```

**Pourquoi cette stack (le meilleur de l'open source e-commerce) :**
- **Medusa v2** : headless, API-first, modulaire (Products/Orders/Pricing/Fulfillment), multi-région & multi-devises natif, extensible par workflows/modules. Alternative sérieuse à Shopify en open source.
- **PostgreSQL** : robustesse transactionnelle (commandes, stocks), standard e-commerce.
- **Redis** : cache + event bus (performance).
- **Next.js (App Router)** : RSC, streaming, SEO SSR/SSG, i18n par segment, Image optimizer.

**Monorepo** : `drburgener/apps/backend` (@dtc/backend) + `drburgener/apps/storefront` (@dtc/storefront), turbo + pnpm.

---

## 3. Ce qui est livré et VÉRIFIÉ (ce soir)

### Backend (Medusa) — opérationnel
- PostgreSQL 16 + Redis 7 (Docker, volumes persistants).
- Migrations (152 tables) + seed.
- **19 produits réels** publiés (status=published), 5 démos en draft.
- Catégories : TIME RENEW, Rose de Caroline, My Skin Collection, Vita C Pearls, Haute Couture, The Essentials.
- **Région Switzerland (CHF)** + Europe (EUR) ; devise CHF ajoutée au store.
- Prix **unités majeures correctes** (CHF 580, 460, 95… ; EUR = CHF×1.07) — bug d'unités corrigé.
- Inventaire (500/item), localisation de stock, **option de livraison Suisse (CHF)**.
- Admin API (dashboard réactivable via `medusa develop`).

### Storefront (Next.js) — design luxe vérifié
- **Hero éditorial** full-bleed : « The art of skin longevity, crafted in Switzerland. » + image CDN réelle.
- **Wordmark** « Dr Burgener — Switzerland · 1955 », header ivoire/backdrop-blur.
- **Section « The Collection »** : grille de 8 produits avec miniatures CDN + **prix CHF corrects** (vérifié : CHF 580/450/460/615/95/390/260/820).
- Polices luxe (Cormorant Garamond display + Jost texte), palette ivoire/or/noir.
- Pays par défaut **/ch** (région Suisse, CHF).
- Metadata + JSON-LD (Organization/WebSite) sur l'accueil.

### Reproductibilité
- Seed corrigé (unités majeures) : `apps/backend/src/scripts/seed-drburgener.ts`.
- Scripts : `db:migrate`, `db:sync-links`, `user`, seed, finalize.

---

## 4. Stratégie SEO

**Fait :**
- Metadata dynamiques (title/description par page), OpenGraph.
- JSON-LD : `Organization` + `WebSite` (accueil), `Product`/`Offer` (PDP via structured-data du starter).
- SSR/SSG Next.js (rendu serveur = crawlable).

**À finaliser :**
- `sitemap.ts` (Next) générant les URLs produits/catégories/pages + **hreflang** (EN/FR/JP/ZH/AR).
- `robots.ts` + redirections 301 depuis les URLs WordPress existantes (mapping sitemap → nouvelles routes).
- Balises `hreflang` alternates par locale.
- Images : `alt` descriptifs, `priority` sur hero/PDP, WebP/AVIF via Image optimizer.
- Core Web Vitals : déjà favorisé par RSC/streaming ; surveiller LCP (hero) et CLS.
- RankMath → équivalent natif Next (metadata + JSON-LD + sitemap).

---

## 5. Internationalisation (i18n)

**Socle EN PLACE et VÉRIFIÉ (2026-12-14) :**
- **5 locales** reliées au store (`store_locale`) : en-US, fr-FR, ja-JP, zh-CN, ar-SA → `/store/locales` les renvoie.
- **Sélecteur de langue desktop** : `LocaleSwitcher` dans le nav (HeadlessUI Listbox), défaut « EN », dropdown 5 langues. Choix → `updateLocale` (cookie `_medusa_locale` + panier) → **rechargement complet**.
- **RTL VÉRIFIÉ de bout en bout** : choix arabe → cookie `ar-SA` → reload → `<html dir="rtl" lang="ar-SA">`. Script inline dans `<head>` (ré-exécuté avant le paint) — fonctionne même sur pages `force-static`.
- `listLocales` passé de `force-cache` à ISR (`revalidate: 3600`) — cache auto-réparant.
- Sélecteur aussi disponible en mobile (side-menu existant).

**RESTANT — traduction de contenu (blocage : décision d'architecture) :**
- Les pages sont `force-static` + ISR → contenu généré **sans contexte requête** (locale par défaut). Le contenu traduit (table Medusa `translation`, vide à ce jour) ne **peut pas** rendus par utilisateur/locale en l'état.
- **Décision d'architecture requise** (trade-off SEO) :
  - **A. Routing par locale** (`/ja/`, `/zh/`, `/ar/`) + génération statique par locale + hreflang → standard SEO-or, mais refonte majeure du routage.
  - **B. Rendu dynamique** (retirer `force-static` des pages clés) → locale par utilisateur, mais perte des bénéfices SEO statique/ISR.
  - **C. Cookie-based (actuel) + traduction comme plus-value UX** → contenu SEO canonique reste en langue par défaut, impact modéré.
- **Travail de contenu** (quel que soit l'architecture) : traduire 19 produits + catégories + contenus marketing en EN/FR/JP/ZH/AR.
- **Polish RTL visuel** : `dir="rtl"` posé, mais layouts à optimiser (propriétés logiques / miroir).

---

## 6. Déploiement (prod)

| Couche | Recommandation | Notes |
|---|---|---|
| Storefront (Next.js) | **Vercel** (ou Netlify) | SSR/edge, image optimizer natif |
| Backend Medusa | **Railway / Render / Fly.io** | conteneur Node, worker + server |
| PostgreSQL | **Neon / Supabase / Railway** | managé, branches, PITR |
| Redis | **Upstash** | serverless Redis (cache/event bus) |
| Paie | Stripe (déjà dans le starter) + Adyen | keys à fournir |
| Fournisseur fulfilment | Externe (à brancher) | 3PL Suisse/Europe |
| Domaine | drburgener.com → storefront | + redirects WP |

**Steps prod :**
1. Provisionner PostgreSQL + Redis managés.
2. Déployer backend Medusa (migrations + seed + admin user) → URL API.
3. Déployer storefront (env : `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`) → domaine.
4. Brancher Stripe/Adyen (live keys) + fournisseur de livraison.
5. Migrer les images en assets propres (plus de hotlink CDN).
6. Configurer redirects 301 WordPress → nouvelles URLs + soumettre sitemap.

---

## 7. Roadmap (refonte « une fonctionnalité à la fois »)

**Terminé et VÉRIFIÉ :**
- [x] Stack réelle PostgreSQL + Medusa + Next.js (pas de HTML statique).
- [x] Catalogue 19 produits réels + prix CHF corrects (unités majeures).
- [x] Région Suisse / CHF + livraison + inventaire.
- [x] Home luxe : hero éditorial, wordmark, grille « The Collection » avec prix.
- [x] **PDP luxe** : titre Cormorant, prix 2xl, marqueurs de confiance, galerie sticky, add-to-cart, onglets « The Details » / « Delivery & Services ».
- [x] **Navigation collections** : filtre `category_id` (product-categories), pages `/categories/[handle]` fonctionnelles (prix exacts), metadata « Dr Burgener Switzerland ».
- [x] **Menu « Collections » dans le nav** : dropdown hover (desktop ≥1024px) listant les 6 collections ; footer avec liens catégories.
- [x] **SEO infra** : `sitemap.ts` recentré sur la région par défaut (32 URLs propres au lieu de 288), démo-categories exclues, `changeFrequency`/`priority` ; `robots.txt` (disallow cart/checkout/account, référence le sitemap).
- [x] Seed reproductible.
- [x] **Socle i18n** : 5 locales (EN/FR/JP/ZH-Hans/AR) reliées au store ; switcher desktop dans le nav (Listbox) ; **RTL vérifié de bout en bout** (arabe → cookie → reload → `dir="rtl" lang="ar-SA"`). Voir section 5.

**À faire (par priorité) :**
1. **Cart & Checkout luxe** (tote/mini-panier, checkout Stripe multi-devises CHF/EUR).
2. **i18n · traduction de contenu** : socle terminé et vérifié (voir section 5). Reste : **décision d'architecture** (routing par locale vs rendu dynamique) + traduction des 19 produits, catégories et contenus marketing en EN/FR/JP/ZH/AR.
3. **SEO final** : hreflang (avec i18n), redirects 301 WordPress → nouvelles URLs, alt/images, OG images.
4. **Contenu marque** : Clinic B-Medic, Haute Couture, Our Laboratory, Rituals (par type de peau), Spas, Our Values/History.
5. **Assets propres** : migrer les images du CDN vers des assets stockés + logo signature.
6. **Auth & comptes** : login/register, wishlists, commandes client.
7. **Paie & fulfilment live** : Stripe/Adyen + 3PL.
8. **Perf & monitoring** : LCP/CLS, analytics, error tracking.

---

## 8. Commandes (rappel)

```bash
# Infra
docker compose up -d                      # postgres + redis

# Backend
cd drburgener/apps/backend
pnpm exec medusa db:migrate
pnpm exec medusa db:sync-links
pnpm exec medusa user -e admin@drburgener.ch -p <motdepasse>
pnpm exec medusa exec ./src/scripts/seed-drburgener.ts   # catalogue
pnpm exec medusa exec ./src/scripts/finalize-catalog.ts  # stock + livraison
pnpm dev                                   # backend :9000

# Storefront
cd drburgener/apps/storefront
pnpm dev                                   # storefront :8000
```

**Env storefront** (`.env.local`) :
```
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=***
NEXT_PUBLIC_DEFAULT_REGION=ch
```

---

## Session 2026-12-14 — filtres, tri, prix, pages e-commerce (vérifiés navigateur)

- **Prix CHF partout** : cause racine = l'index de recherche Medusa n'indexait que `eur`/`usd` (`PRICE_CURRENCIES` backend `search/helpers/pricing.ts` + `SEARCH_PRICE_CURRENCIES` storefront `lib/search-client.ts`) → `chf` ajouté aux deux, `medusa db:migrate:search`, TRUNCATE `search_pg_product_v1`, FLUSHALL, restart backend → 59 docs avec `min_price_chf`/`max_price_chf`/`on_sale_chf`. Format luxe « CHF 460 » / « CHF 620.60 » via `convertToLocale` (`lib/util/money.ts`). Zéro EUR observé sur store/catégorie/PDP/recherche/panier.
- **Filtres Options** : les 59 `product_option` étaient toutes `is_exclusive=true` → l'`OptionsPicker` (fetch `/store/product-options?is_exclusive=false`) renvoyait vide. Consolidation SQL en UNE option partagée « Format » (`opt_shared_format_00000000000001`, non exclusive) + 3 valeurs (30 ml, 50 ml, Signature), 59 variants reliés, 0 orphelin. Facettes live : 30 ml(1), 50 ml(1), Signature(57). Clic chip → 13 produits, style sélectionné + `aria-pressed` réactifs.
- **Tri** : `SortProducts` réécrit en boutons (Latest Arrivals / Price Low → High / Price High → Low), URL `?sortBy=price_asc`, prix croissants vérifiés (CHF 90→200), surlignage or suit l'URL.
- **Réactivité client** : `useSearchParams()` ne se re-synchronise PAS après un `router.push` même URL (données serveur à jour, état client figé). Envelopper `history.pushState` échoue (Next dev le patche lui-même). Fix : hook `useLiveSearchParams` (`lib/util/use-live-search-params.ts`) = polling 200 ms de `window.location.search` + popstate, comparé en string (pas de re-render inutile). Utilisé par `RefinementList` pour `sortByFromUrl` + `selectedValueIds`.
- **Home** : hero scindé image|texte (lisibilité), sections campaign + savoir-faire, 17/17 images chargées. WAF drburgener.com : les fichiers `TIMERENEW_packshot*` sont bloqués pour le fingerprint du navigateur de test (200 côté serveur, fail côté navigateur) → `CRAFT_IMG` = `2026/05/My-skin-x-caroline-1-2000x1792.jpg` (vérifié). Source de vérité URLs images = Store API WooCommerce `/wp-json/wc/store/v1/products`.
- **Contact** : plus de placeholder — page B-mediC réelle (Rue du Midi 12, 1003 Lausanne, +41 21 329 03 05, moments@drburgener.com, fondée 2018 par Dr. Pauline Burgener & Dr. Nicolas Chami), formulaire mailto, JSON-LD `MedicalBusiness`.
- **Vérifié navigateur** : PDP (CHF + galerie + add to cart), recherche « serum » (23 produits CHF), panier E2E (Cart(1) → Your Cart → CHF 390 + livraison offerte → Go to checkout), burger mobile 390 px (7 entrées), compte demo (11 commandes), checkout API 11 commandes seedées.
- **Pièges outillage** : le navigateur de test garde les vieux chunks (même filename, contenu changé) → `Network.clearBrowserCache` + `setCacheDisabled` avant tout test UI ; prix dans le DOM = `CHF&nbsp;240` (utiliser `[data-testid="price"]` + regex `\u00a0`) ; `cache: force-cache` de Next peut servir d'anciennes données → purger `.next/cache/fetch-cache` + restart.

## Session 2026-12-14 (bis) — Méga-menus Apple/LV, typo header unifiée, mobile plein écran

- **Méga-menus desktop** (`layout/templates/nav/index.tsx`) : 3 panneaux pleine largeur (Skincare 3 colonnes / Gifts / Collections) façon Louis Vuitton — colonne éditoriale (eyebrow dorée + titre Cormorant + copy + CTA), colonnes de liens (22/4/7 liens), image campagne légendée. Animation Apple : courbe `ease-luxury` = `cubic-bezier(0.22,1,0.36,1)` exposée dans `tailwind.config.js` + keyframes `fade-up` ; panneau drop+fade 500 ms, colonnes en cascade 120/200/280 ms (`transitionDelay` inline), image settle scale 1.04→1 (700 ms, delay 150 ms), soulignement or `scale-x-0→100` sous les triggers. Accessible clavier (`group-focus-within`).
- **Typographie header unifiée** (plainte « langue/account/carte pas la même police ») : UNE classe `UTILITY_CLASS` = `text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-soft hover:text-gold-deep` sur les 4 utilitaires (Search, LocaleSwitcher, Account, Cart — le Cart dropdown starter avait `hover:text-ui-fg-base` sans taille). Vérifié computed : les 4 = Jost 11.2 px, tracking 2.24 px, uppercase.
- **Menu mobile plein écran** (`side-menu`) : portal → `document.body`, sections éditoriales (Boutique / The Maison), items Cormorant 1.7rem cibles tactiles 56 px, cascade `animate-fade-up` 60→540 ms, pied langue/pays/copyright, ESC + scroll lock + `invisible` fermé (pas de piège à focus).
- **Piège CSS containing block** : le header a `backdrop-blur-md` (backdrop-filter) → containing block des descendants `fixed` → un overlay `fixed inset-0` y est rogné à la hauteur du header (mesuré 390×72 !). Fix : `createPortal(..., document.body)` pour le side-menu ET le drawer de recherche. Les panneaux méga-menu (`absolute top-full`) et le cart dropdown (`absolute`, inline) n'en souffrent pas.
- **Piège HeadlessUI Transition dans un portal** : enterFrom appliqué, enterTo jamais (drawer figé `translate-x-full`, x=390), leave/unmount bloqué (le X ne fermait pas). Fix : HeadlessUI Transition supprimé pour ces 2 overlays → bascule CSS déterministe (`open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-6 opacity-0"`) + ESC/backdrop/scroll lock en useEffect.
- **Images panneaux méga-menu** : `<Image fill>` de next/image dans un panneau `visibility:hidden` → IntersectionObserver jamais déclenché (currentSrc vide, nw=0). Fix : composant client `panel-image` = `<img>` natif `loading="eager"` (config next `unoptimized:true` → next/image n'apporte rien) + chaîne fallback `onError` (TIMERENEW6→TIMERENEW5→My-skin). Vérifié 3/3 (nw 1254/1254/2000).
- **Artefact navigateur de test (PAS un bug site)** : page headless = `visibilityState: hidden`, `hasFocus: false`, 0 tick rAF → Chrome GÈLE transitions/animations CSS (computed figés aux états de départ : menu « ouvert » mesuré hidden/0 ; panneau desktop y=96 = `-translate-y-2`). Méthode de vérif : `el.style.transition='none'` + reflow → le computed snap à l'état final (menu visible/1/identique ; drawer x=0). En navigateur réel visible, tout anime normalement.
- **Vérifié** : 9/9 routes 200 (home, store, face, gifts, PDP time-renew-astaxanthin, cart, account, contact, search) ; typo 4 utilitaires identique ; panneaux 1425×402 pleine largeur, 33 liens, images chargées ; menu mobile 390×844 plein écran (portal BODY), 7 items, fermeture X ; drawer portal + « serum » = 12 hits (limite 12/page), fermeture X.

## Session 2026-12-14 (ter) — Refonte store `/ch/store` luxe (direction Louis Vuitton)

- **En-tête éditorial** : hero « The Collection » (Cormorant 3.4rem) + eyebrow or « Swiss Longevity Skincare · Lausanne » + copy maison + hairline dorée. Metadata page luxe (« The Collection — Swiss Longevity Skincare », avant : « Store » générique).
- **Toolbar** (`store-refinements/toolbar.tsx`) : comptage live via `useStats` (« 59 products » → « 1 product ») + `SortButtons` (6 boutons, actif = or + `aria-pressed`) AU-DESSUS de la grille ; le tri a quitté la sidebar (ancien FilterRadioGroup supprimé — personne d'autre ne l'importait, vérifié par grep). Mobile = bouton « Filter » → overlay plein écran (portal `document.body`, même pattern que le side-menu : bascule CSS déterministe, ESC, scroll lock) contenant tri + filtres + « View results ».
- **Cartes LV** (`store-hits/index.tsx`) : aspect 4/5, `CardImage` = `<img>` natif eager + `onError` → placeholder propre, zoom 900 ms `ease-luxury` au survol, voile noir, titre → or, eyebrow « Discover » révélé au hover. Grille 2/3 colonnes, espacements généreux (`gap-y-14`).
- **`CardImage`** (`products/components/card-image`) : remplace next/image sur TOUTES les cartes produit (store hits + `product-preview` → catégories, PDP liés, home, recherche). Cause : lazy natif de next/image jamais déclenché sur page sans frames de rendu (0/12 images) + WAF flapping sur `TIMERENEW_packshot*` ; config `unoptimized:true` → next/image n'apportait rien. Après fix : store 12/12, catégorie face 12/12, PDP liés 23/23.
- **Filtres raffinés** : chaque bloc de la sidebar = section à séparateur hairline (`border-t border-hairline py-6 first:border-t-0 first:pt-0` — les blocs vides se retirent du DOM, donc pas de bordure orpheline), eyebrow or `tracking-[0.3em]`, cases carrées custom 13 px (or quand sélectionné) + switch custom « On sale only », chips Format h-9, slider prix (track or, valeurs `tabular-nums`), chips de filtres actifs.
- **Vérifié navigateur** : tri « Price: Low → High » = CHF 70/90/95/95 + URL `?product[sortBy]=…min_price_chf:asc` ; chip « 30 ml » = or + chip « Format: 30 ml » + compteur « 1 product » ; overlay mobile 390×844 portal BODY (tri desc via overlay → URL desc, « View results » ferme → hidden) ; zéro EUR ; 0 erreur de compilation.

*Dernière mise à jour : 2026-12-14 — refonte store `/ch/store` luxe vérifiée (en-tête éditorial, toolbar useStats, CardImage eager+fallback, filtres hairline, overlay mobile) ; méga-menus + typo header + mobile plein écran (session bis).*