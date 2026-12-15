# Benchmark luxe — Dr Burgener vs Louis Vuitton vs La Prairie (15.12.2026)

Sources : audit live ch.louisvuitton.com/fra-ch (Parfums & Beauté + parcours génériques) et laprairie.com/fr-ch (desktop 1440 + mobile 390), inventaire code/DB de notre refonte (`f740ab5`), site d'origine drburgener.com (`audit/`).
Preuves brutes : `~/.hermes/cache/scratch/benchmark/` (`laprairie.md`, `lv_raw.json`, `lp_*.txt`).

---

## 1. Synthèse

**Où on est déjà au niveau (ou devant)**
- Localisation : 10 langues complètes, RTL arabe. La Prairie laisse fuiter de l'anglais partout sur fr-ch (« VIEW PRODUCT », chat, développement durable, résultats du quiz qui basculent en en-ch).
- Contenu de marque : 7 pages Maison, 6 rituels, 41 spas (La Prairie : 12), presse, journal. La Prairie a un blog vide.
- Consultation de peau intégrée → rituel. Commerce agentique UCP/MCP + llms.txt (La Prairie vient de l'ajouter ; LV ne l'a pas).
- Paiement sur facture et par virement (aucun des deux ne le propose).
- Catalogue façon LV : drawer de filtres, quick-add, sticky bar, récemment consultés, mini-panier qui s'ouvre après un ajout.

**Où on perd clairement** : les **services** et les **rituels d'achat** qui font le luxe.
- Échantillons au choix, emballage et message cadeau, conseiller joignable partout, prise de rendez-vous, wishlist, retrait en boutique.
- Infrastructure : paiements réels (Apple Pay, TWINT…), e-mails transactionnels, preuves produit (INCI, résultats cliniques), CRM et fidélité.

**Constat qui contredit une décision passée** : **LV et La Prairie affichent tous les deux le prix sur les cartes produit** (LV : « 145.00 CHF » ; La Prairie : prix + tailles). LV a même un filtre « Gamme de prix » en Parfums, et La Prairie un tri par prix. On les a retirés à ta demande ; c'est un choix de marque légitime, mais ce n'est pas « ce que fait LV ». À trancher (cf. §5).

---

## 2. Comparatif par parcours

Légende : ✅ présent · ◐ partiel · ❌ absent

### Global / navigation
| Élément | LV | La Prairie | Nous |
|---|---|---|---|
| Bandeau annonce rotatif (services, offres) | ✅ (retours étendus fêtes) | ✅ 3 messages (GWP, consultation, -15 %) | ◐ 1 message fixe |
| Méga-menu avec tuiles éditoriales | ✅ | ✅ (Catégorie / Collection / Bénéfice + quiz) | ✅ |
| Entrée « Expérience / Services » dédiée | ✅ Services | ✅ EXPERIENCE (consultation, masterclass, spas) | ◐ La Maison |
| Fidélité au 1er niveau du menu | – | ✅ | ❌ |
| Conseiller joignable (tél / WhatsApp / Apple Messages / e-mail) | ✅ 7j/7, footer + PDP + panier + checkout | ✅ tél + chat + vidéo flottants | ◐ page contact seulement |
| Store / spa locator géolocalisé + carte + itinéraire | ✅ | ✅ | ◐ liste de spas sans carte |
| Bandeau cookies conforme (nLPD/RGPD) + analytics | ✅ | ✅ CMP + GA4 | ❌ ni CMP ni analytics |
| Newsletter (footer + page) | ✅ (sans remise) | ✅ -15 % dès CHF 350 | ❌ |
| Réseaux sociaux | ✅ | ◐ Instagram seul | ❌ |

### Recherche
| | LV | La Prairie | Nous |
|---|---|---|---|
| Suggestions live | ✅ | ✅ | ✅ |
| Résultats segmentés (Produits / Magasins / Maison / FAQ) | ✅ | ◐ produits + pages | ◐ produits |
| Tendances / recherches récentes avant saisie | ◐ | ❌ | ❌ |
| Zéro résultat → recommandations | ✅ | ❌ | à vérifier |

### PLP
| | LV | La Prairie | Nous |
|---|---|---|---|
| Prix sur cartes | ✅ | ✅ | ❌ (décision) |
| Badges (Nouveau, Édition limitée, Exclusivité en ligne, Best-seller, Épuisé) | ✅ | ✅ 7 badges | ◐ |
| Tailles en chips sur la carte | – | ✅ | ❌ |
| Wishlist (cœur) | ✅ | ❌ | ❌ |
| Quick-add → mini-panier | ✅ | ✅ | ✅ |
| Tuiles éditoriales dans la grille | ✅ | ✅ | ◐ rails |
| Filtres métier (famille olfactive / bénéfice / collection) | ✅ | ✅ | ✅ |

### PDP
| | LV | La Prairie | Nous |
|---|---|---|---|
| Vidéo produit | ✅ | ❌ | ❌ |
| Essai virtuel / IA (teintes) | ✅ « Trouvez vos teintes avec l'IA » + caméra | ❌ | ❌ (équivalent soin : diagnostic peau IA) |
| Gravure / personnalisation offerte | ✅ initiales ou date | ❌ | ❌ |
| Recharge (« Choisir une recharge ») | ✅ | ✅ SKU recharge | ❌ |
| « Contacter un conseiller » à côté du CTA | ✅ | ✅ Trouver une boutique | ❌ |
| Trouver en magasin / stock boutique | ✅ | ✅ | ❌ (clinique B-mediC) |
| Résultats cliniques chiffrés + notes de bas de page | ✅ (30 personnes) | ✅ (72 % de 32 panélistes) | ❌ |
| INCI complet | ✅ | ✅ + brevet | ❌ (0/59 produits en DB) |
| Mode d'emploi en étapes | ✅ | ✅ carrousel | ◐ rituel |
| Cross-sell rituel 01/02/03 | ✅ « À découvrir » | ✅ + « Créer votre coffret » | ✅ |
| Avis clients | ❌ | ✅ Yotpo (120 avis, traduits par IA) | ❌ |
| Alerte retour en stock | ◐ | ✅ « M'avertir » | ❌ |
| Promesse de livraison | ✅ jour même / J+1 | ◐ | ◐ |
| Points fidélité gagnés | – | ✅ | ❌ |

### Panier
| | LV | La Prairie | Nous |
|---|---|---|---|
| **Choix de 2 échantillons offerts** | ✅ | ◐ kit auto, sans choix | ❌ (alors que la PDP promet des échantillons) |
| **« Cette commande est un cadeau » + message** | ✅ | ✅ 250 caractères + coffret signature | ❌ |
| Emballage festif / coffret signature | ✅ | ✅ | ❌ |
| GWP par paliers (300 / 600 / 1 200 CHF) | – | ✅ | ❌ |
| Barre de progression vers la livraison offerte | – | ❌ | ✅ |
| Code promo | ❌ (jamais) | ✅ | ✅ |
| Conseiller / téléphone dans le panier | ✅ | ✅ | ❌ |
| Logos des moyens de paiement | ✅ | ✅ | ◐ |

### Checkout
| | LV | La Prairie | Nous |
|---|---|---|---|
| Achat invité, e-mail d'abord | ✅ | ✅ | ✅ |
| Connexion Google / Apple | ✅ | ✅ Google | ❌ |
| Paiement express en tête (Apple Pay / Google Pay / PayPal / Shop Pay) | ✅ | ✅ | ❌ |
| TWINT / Klarna | – | ✅ / ✅ | ❌ |
| Facture / virement | ❌ | ❌ | ✅ (avantage) |
| Retrait en boutique | ✅ 3-5 j | ❌ | ❌ → retrait clinique Lausanne |
| Autocomplétion d'adresse | ✅ | ✅ | ❌ |
| Prix au litre (Suisse, OIP) | – | ✅ | ❌ (à vérifier juridiquement) |
| Rappel de panier abandonné | ✅ | ✅ annoncé | ❌ |
| E-mail de confirmation / expédition | ✅ | ✅ | ❌ (aucun module e-mail) |

### Compte / relation client
| | LV | La Prairie | Nous |
|---|---|---|---|
| Wishlist partageable | ✅ | ❌ | ❌ |
| Inscription : civilité, date de naissance, consentement marketing | ✅ | ✅ | ◐ (ni date de naissance ni consentement) |
| Activation par code e-mail | ✅ | – | ◐ |
| Prise de rendez-vous avec créneaux réels | ✅ boutique, motifs : Découverte / Personnalisation / Réparations / Échanges | ✅ visio 20 min gratuite + soins Maison Zurich | ❌ |
| Fidélité à paliers | – | ✅ Silver / Rose / Champagne / Gold, points boutique et en ligne | ❌ |
| Parrainage | – | ✅ | ❌ |
| Suivi de commande invité | ◐ | ❌ | ❌ |
| App / LV Pass | ✅ | – | – |

### Contenu
| | LV | La Prairie | Nous |
|---|---|---|---|
| Magazine (défilés, arts et culture, Maison, durabilité) | ✅ | ◐ | ◐ journal (3 articles) |
| Masterclasses vidéo achetables | – | ✅ | ❌ |
| Guides de soins saisonniers / occasions | – | ✅ | ◐ rituels par type de peau |
| Guide cadeaux par persona | ✅ L'Art d'Offrir | ✅ 5 personas | ❌ (existait sur le site d'origine) |
| Pages science / héritage | ✅ | ✅ | ✅ |

---

## 3. Ce qui manque — roadmap priorisée

Effort : S ≤ 1 jour · M 2-4 jours · L ≥ 1 semaine. Dépendances notées.

### P0 — indispensable pour vendre au niveau luxe (avant ouverture)
| # | Livrable | Pourquoi (benchmark) | Dépendance | Effort | Critère d'acceptation |
|---|---|---|---|---|---|
| 1 | **Paiements réels** : cartes + Apple Pay + Google Pay + TWINT + PayPal via Stripe (Klarna en option), boutons express en tête du checkout | LV et LP ; TWINT incontournable en Suisse | Clés Stripe (toi) + vérification du domaine Apple Pay | M | Commande payée par carte, Apple Pay et TWINT en test ; webhook → commande capturée |
| 2 | **E-mails transactionnels** : confirmation, expédition (suivi La Poste), réinitialisation du mot de passe, virement (IBAN + référence), bienvenue — ×10 langues, gabarit luxe | Tout le monde ; aujourd'hui rien ne part | Fournisseur (Resend / Postmark) + domaine SPF/DKIM | M | 5 gabarits reçus en FR/DE/EN, rendu mobile, liens fonctionnels |
| 3 | **Échantillons au choix** : « Choisissez vos 2 échantillons offerts » dans le panier (LV), stock d'échantillons géré | La PDP promet des échantillons sans aucun mécanisme | Liste des échantillons disponibles (toi) | M | Choix sauvegardé sur la commande, visible dans l'admin et sur la confirmation |
| 4 | **Commande cadeau** : case « Cette commande est un cadeau », message de 250 caractères, bon de livraison sans prix, emballage signature | LV + LP | Visuel de l'écrin Dr Burgener | S-M | Message sur la commande + e-mail ; bordereau sans prix |
| 5 | **Conseiller partout** : « Contacter un conseiller » (téléphone, WhatsApp, e-mail) sur la PDP, dans le panier, au checkout et dans le footer, avec horaires | LV 7j/7 ; LP tél + chat | Numéro WhatsApp Business | S | Lien wa.me / tel: visible sur 4 surfaces, ×10 langues |
| 6 | **Retrait à la clinique B-mediC Lausanne** (option de livraison gratuite) | LV « Retrait en magasin » | — | S | Option sélectionnable, adresse et horaires sur la confirmation |
| 7 | **Fiche produit « preuve »** : INCI complet, résultats cliniques avec notes de bas de page (n panélistes, méthode), conseils d'utilisation en étapes | LV + LP ; 0/59 produits ont l'INCI | Données labo (Dr Burgener) | M (saisie) | 59 PDP avec INCI ; claims sourcés sur les héros |
| 8 | **Bandeau cookies (nLPD/RGPD) + analytics** (GA4 / Plausible + consent mode) + suivi d'erreurs | LV + LP ; sans ça, aucune mesure du tunnel | Choix de l'outil | S-M | Refus = aucun traceur ; funnel ajout → achat mesuré |
| 9 | **Conformité Suisse/UE** : prix au litre, formulaire de rétractation UE, mentions de la personne responsable cosmétique (règlement UE 1223/2009) | LP le fait | Validation juridique | S | Pages à jour, prix unitaire au checkout |

### P1 — fidéliser et convertir comme La Prairie (0-2 mois après ouverture)
| # | Livrable | Benchmark | Effort | Critère |
|---|---|---|---|---|
| 10 | **Prise de rendez-vous** : consultation clinique (sur place) + visio 20 min gratuite, créneaux réels, motifs (Diagnostic / Haute Couture / Suivi) | LP visio, LV boutique | M (Cal.com ou équivalent, embed ×10 langues) | Réservation → e-mail + calendrier ; CTA depuis les résultats du quiz, la PDP et le menu |
| 11 | **Wishlist** (invité en local + synchronisée au compte + partage par lien) | LV | M | Cœur sur carte/PDP, page « Mes favoris », fusion à la connexion |
| 12 | **Quiz 2.0** : « Ajouter tout le rituel au panier » en 1 clic, URL de résultats partageable, envoi par e-mail (opt-in), ajout de la texture préférée et de la routine actuelle | LP | M | 1 clic = n produits au panier ; lien qui rouvre le résultat |
| 13 | **Newsletter + CRM** : opt-in footer/checkout/inscription, flux bienvenue + panier abandonné + réassort ; privilège (échantillon / avant-première) plutôt qu'une remise | LP -15 % ; LV sans remise | M | Panier abandonné → e-mail à 1 h et 24 h |
| 14 | **Alerte retour en stock** (« M'avertir ») | LP | S | E-mail enregistré, envoi au réassort |
| 15 | **Guide cadeaux par persona** + collection « Idées cadeaux » (existait sur l'original) | LV + LP | S-M | Page + entrée menu, saisonnière |
| 16 | **Bandeau annonce rotatif** (services : consultation, retrait clinique, livraison offerte) | LP | S | 3 messages ×10 langues, pause au survol (a11y) |
| 17 | **Inscription enrichie** : civilité, date de naissance (anniversaire), consentement marketing distinct, connexion Google/Apple | LV | M | Champs en DB ; social login OK |
| 18 | **Search+** : tendances et produits phares avant saisie, résultats « Rituels / Maison / FAQ », zéro résultat → suggestions | LV | S-M | Overlay jamais vide |
| 19 | **Spa locator** : carte, géolocalisation, itinéraire, lien de réservation du spa | LP + LV | M | 41 spas sur une carte, filtre par pays |
| 20 | **Autocomplétion d'adresse** (Google Places / Swiss Post API) | LV + LP | S | Adresse CH complétée en 1 sélection |

### P2 — se démarquer (2-6 mois)
| # | Livrable | Benchmark | Effort |
|---|---|---|---|
| 21 | **Programme de fidélité à paliers** (style LP, noms Dr Burgener : ex. Ivoire / Perle / Or / Platine) : points en ligne + clinique, anniversaire, avant-premières, invitations, catalogue de récompenses (soins, consultation) | LP | L |
| 22 | **« Composez votre coffret »** (3 produits, -10 % automatique) + coffrets découverte / formats voyage dédiés | LP | M |
| 23 | **GWP par paliers** saisonniers (trousse dès CHF 300, format deluxe dès CHF 600…) ajoutés automatiquement et visibles au panier | LP | M |
| 24 | **Avis clients vérifiés** (post-achat, modération, mention « incité », AggregateRating JSON-LD) — ou choix assumé « pas d'avis » comme LV | LP / LV | M |
| 25 | **Vidéo** : textures et gestuelle d'application sur PDP + hero de la home | LV | M (production) |
| 26 | **Personnalisation / Haute Couture en ligne** : prise de demande du soin sur mesure, nom gravé sur le pot (équivalent de la gravure LV) | LV gravure | L |
| 27 | **Recharges** (pots rechargeables) + bonus fidélité | LV + LP | Produit + M |
| 28 | **Masterclasses / journal vidéo achetables** (Dr Chami, laboratoire) | LP | M + contenu |
| 29 | **Suivi de commande invité** (n° + e-mail) | — | S |

### P3 — leadership (« plus beau site du secteur »)
- **Diagnostic de peau par IA** (selfie → rides / taches / hydratation → rituel). Ni LV ni LP ne l'ont pour le soin ; LV le fait pour les teintes de rouge à lèvres.
- **Commerce conversationnel** : conseiller IA ×10 langues branché sur l'UCP et le catalogue, avec transfert vers un humain (WhatsApp).
- **Clienteling** : fiche cliente unique en ligne + clinique (historique de soins, recommandations du médecin, réassort prédictif).
- **Expérience « Maison »** : réservation de soins en clinique et dans les 41 spas partenaires depuis le site.

---

## 4. Stratégie : notre angle face à LV et La Prairie
1. **La clinique comme preuve** : LP s'appuie sur Clinique La Prairie (1931). Dr Burgener a une vraie clinique (B-mediC, Lausanne). Mettre médecin + clinique + consultation au cœur du parcours (rendez-vous, retrait clinique, suivi de soins), comme LP met ses « Beauty Advisors » à côté du bouton d'achat.
2. **Service avant promotion** : LV ne fait jamais de remise ; il offre gravure, échantillons, emballage et conseiller 7j/7. LP fait des remises (-15 %, -10 % duo) mais les habille en « privilèges ». Recommandation : style LV (zéro remise visible), privilèges LP (échantillons, GWP, fidélité). Le code promo pourrait être masqué derrière un lien discret.
3. **Haute Couture = notre « gravure »** : le soin sur mesure est l'élément le plus différenciant du site d'origine. Le rendre réservable en ligne.
4. **Fiabilité multilingue** : notre avance sur LP (10 langues sans fuite) est un argument pour l'international (Moyen-Orient, Asie). Ajouter les devises (AED, JPY…) en P2.
5. **Rituel → panier en 1 clic** : la consultation existe ; c'est le levier de conversion n° 1 de LP.

## 5. Décisions à prendre (toi)
| Sujet | Options | Ma recommandation |
|---|---|---|
| Prix sur les cartes | garder masqués / afficher comme LV et LP | **Afficher sobrement** (comme LV) ; masqué = friction et SEO Shopping plus faible. Ta décision. |
| Remises | aucune / -10 % bienvenue / -15 % LP | Aucune remise affichée ; privilège échantillon + GWP |
| Avis clients | oui (LP) / non (LV) | Non au lancement ; témoignages médecin + presse |
| Fidélité | lancer maintenant / après 6 mois de données | Après le CRM (P2) |
| Paiements | Stripe (cartes, Apple Pay, TWINT, Klarna) / Datatrans / Adyen | Stripe (déjà câblé, TWINT inclus) |
| E-mails | Resend / Postmark / Brevo | Resend (DX) ou Brevo (CRM + newsletter en un) |
