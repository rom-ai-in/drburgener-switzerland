// ============================================================================
// DR BURGENER SWITZERLAND — Canonical product catalog
// Extracted from the live site (drburgener.com) : real names, real CHF prices,
// real brand copy where available. Descriptions marked [draft] are luxury-copy
// refinements authored for the refactoring, to be reviewed by the brand.
// Prices stored in minor units (cents of CHF). 1 CHF = 100.
// ============================================================================

export interface CatalogProduct {
  handle: string;
  name: string;
  name_fr: string;
  subtitle: string;          // e.g. "Face Serum · 30 ml"
  description: string;       // EN
  description_fr: string;    // FR
  price: number;             // CHF minor units
  collection: string;        // collection handle
  concerns: string[];        // skin-concern tags
  thumbnail?: string;        // real CDN image if verified
  draft?: boolean;           // true => copy authored for refactor, needs brand sign-off
}

export const COLLECTIONS = [
  { handle: "time-renew",     name: "TIME RENEW",     name_fr: "TIME RENEW",     tagline: "Everyday skin longevity." },
  { handle: "vita-c-pearls",  name: "Vita C Pearls",  name_fr: "Perles Vita C",  tagline: "The illuminating power of vitamin C." },
  { handle: "rose-de-caroline", name: "Rose de Caroline", name_fr: "Rose de Caroline", tagline: "The rare rose, distilled." },
  { handle: "my-skin-collection", name: "My Skin Collection", name_fr: "Ma Collection de Peau", tagline: "A ritual that is unmistakably yours." },
  { handle: "haute-couture",  name: "Haute Couture",  name_fr: "Haute Couture",  tagline: "Skincare designed for your skin, alone." },
  { handle: "the-essentials", name: "The Essentials", name_fr: "Les Essentiels", tagline: "The foundation of every ritual." },
];

export const PRODUCTS: CatalogProduct[] = [
  // ── TIME RENEW ──────────────────────────────────────────────────────────
  {
    handle: "time-renew-astaxanthin",
    name: "TIME RENEW Astaxanthin",
    name_fr: "TIME RENEW Astaxanthine",
    subtitle: "Face Serum · 30 ml",
    description: "The biphasic serum of the TIME RENEW range. It combines astaxanthin — one of the most powerful antioxidants used in cosmetology — with vitamin E, carnosine, green coffee extract and hyaluronic acid.",
    description_fr: "Le sérum biphasé de la gamme TIME RENEW. Il associe l'astaxanthine — l'un des antioxydants les plus puissants de la cosmétique — à la vitamine E, la carnosine, l'extrait de café vert et l'acide hyaluronique.",
    price: 39000,
    collection: "time-renew",
    concerns: ["finelines", "dullness", "dehydration"],
    thumbnail: "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW_packshot3-1.jpeg",
  },
  {
    handle: "time-renew-matrix",
    name: "TIME RENEW Matrix",
    name_fr: "TIME RENEW Matrix",
    subtitle: "Face Cream · 50 ml",
    description: "The MATRIX face cream uses technology inspired by the structure of cell membranes to strengthen the skin's protective barrier. Its soothing, antioxidant formula supports collagen formation and the natural recycling of cellular components.",
    description_fr: "La crème visage MATRIX utilise une technologie inspirée de la structure des membranes cellulaires pour renforcer la barrière protectrice de la peau. Sa formule apaisante et antioxydante soutient la formation de collagène et le recyclage naturel des composants cellulaires.",
    price: 46000,
    collection: "time-renew",
    concerns: ["finelines", "redness", "dehydration"],
    thumbnail: "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW_packshot2-1024x765.jpg",
  },
  {
    handle: "skin-time",
    name: "SKIN TIME",
    name_fr: "SKIN TIME",
    subtitle: "Food Supplement · 30 days",
    description: "Our first food supplement dedicated to skin longevity. It combines hyaluronic acid, Ceramosides™ plant extract and vitamin C, which contributes to normal collagen formation — a simple step to incorporate into your daily life.",
    description_fr: "Notre premier complément alimentaire dédié à la longévité de la peau. Il associe acide hyaluronique, extrait végétal Ceramosides™ et vitamine C, qui contribue à la formation normale de collagène.",
    price: 9500,
    collection: "time-renew",
    concerns: ["finelines", "dehydration"],
    thumbnail: "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW_packshot1-1024x1024.png",
  },

  // ── VITA C PEARLS ───────────────────────────────────────────────────────
  {
    handle: "vita-c-pearls-intense-collection",
    name: "Vita C Pearls Intense Collection",
    name_fr: "Collection Les Perles Vita C",
    subtitle: "The Collection",
    description: "An exceptional skincare ritual designed around the illuminating and revitalizing power of vitamin C. Concentrated pearls, dissolved fresh, activate a serum of pure radiance.",
    description_fr: "Un rituel d'exception conçu autour du pouvoir illuminant et revitalisant de la vitamine C. Des perles concentrées, dissoutes à la demande, activent un sérum de pure radiance.",
    price: 65000,
    collection: "vita-c-pearls",
    concerns: ["dullness", "hyperpigmentation"],
    thumbnail: "https://drburgener.com/wp-content/uploads/2026/02/recommendation.jpg",
  },
  {
    handle: "vita-c-face-cream",
    name: "Vita C+ Face Cream",
    name_fr: "La Crème Visage Vita C+",
    subtitle: "Face Cream · 50 ml",
    description: "A radiance-boosting face cream built on stabilised vitamin C, to illuminate and even the complexion day after day.",
    description_fr: "Une crème visage à l'éclat, à la vitamine C stabilisée, pour éclairer et unifier le teint jour après jour.",
    price: 49000,
    collection: "vita-c-pearls",
    concerns: ["dullness", "hyperpigmentation"],
    draft: true,
  },

  // ── ROSE DE CAROLINE (x Chopard) ────────────────────────────────────────
  {
    handle: "rose-de-caroline-face-serum",
    name: "Rose de Caroline Face Serum",
    name_fr: "Rose de Caroline Sérum Visage",
    subtitle: "Face Serum · 30 ml",
    description: "The serum of the Rose de Caroline line — a rare rose distilled for the maison, in collaboration with Chopard. [draft]",
    description_fr: "Le sérum de la ligne Rose de Caroline — une rose rare distillée pour la maison, en collaboration avec Chopard. [draft]",
    price: 61500,
    collection: "rose-de-caroline",
    concerns: ["finelines", "dehydration"],
    draft: true,
  },
  {
    handle: "rose-de-caroline-face-cream",
    name: "Rose de Caroline Face Cream",
    name_fr: "Rose de Caroline Crème Visage",
    subtitle: "Face Cream · 50 ml",
    description: "The cream of the Rose de Caroline line — nourishing, comforting, luminous. [draft]",
    description_fr: "La crème de la ligne Rose de Caroline — nourrissante, réconfortante, lumineuse. [draft]",
    price: 82000,
    collection: "rose-de-caroline",
    concerns: ["dry", "finelines"],
    draft: true,
  },

  // ── MY SKIN COLLECTION / PERSONALISED ───────────────────────────────────
  {
    handle: "my-skin-collection",
    name: "My Skin Collection",
    name_fr: "Ma Collection de Peau",
    subtitle: "Personalised Ritual",
    description: "A collection composed around your skin, following a diagnostic. The right textures, the right actives, the right order — your skin, your formula.",
    description_fr: "Une collection composée autour de votre peau, à la suite d'un diagnostic. Les bonnes textures, les bons actifs, le bon ordre — votre peau, votre formule.",
    price: 45000,
    collection: "my-skin-collection",
    concerns: ["all"],
  },

  // ── THE ESSENTIALS / SINGLE PRODUCTS ────────────────────────────────────
  {
    handle: "cleansing-milk",
    name: "Cleansing Milk",
    name_fr: "Le Lait Démaquillant",
    subtitle: "Cleanser · 200 ml",
    description: "The first gesture of every ritual — a gentle milk that lifts makeup and impurities without stripping the skin.",
    description_fr: "Le premier geste de tout rituel — un lait doux qui élimine maquillage et impuretés sans agresser la peau.",
    price: 20000,
    collection: "the-essentials",
    concerns: ["all"],
    draft: true,
  },
  {
    handle: "floral-toner",
    name: "Floral Toner",
    name_fr: "La Lotion Florale",
    subtitle: "Toner · 200 ml",
    description: "A floral lotion to refresh, rebalance and prepare the skin to receive its serum.",
    description_fr: "Une lotion florale pour rafraîchir, rééquilibrer et préparer la peau à recevoir son sérum.",
    price: 17000,
    collection: "the-essentials",
    concerns: ["all"],
    draft: true,
  },
  {
    handle: "hydra-filler-face-mask",
    name: "Hydra-Filler Face Mask",
    name_fr: "Le Masque Visage Hydra-Filler",
    subtitle: "Face Mask · 75 ml",
    description: "A deep hydration mask to plump the skin and restore its comfort.",
    description_fr: "Un masque hydratation profonde pour repulper la peau et lui restituer confort et souplesse.",
    price: 31000,
    collection: "the-essentials",
    concerns: ["dehydration", "dry"],
    draft: true,
  },
  {
    handle: "hydra-balance-face-cream",
    name: "Hydra Balance Face Cream",
    name_fr: "La Crème Visage Hydra-Balance",
    subtitle: "Face Cream · 50 ml",
    description: "A balancing moisturiser for combination skin — hydration where needed, lightness where required.",
    description_fr: "Une hydratation équilibrante pour peau mixte — hydratation là où elle est utile, légèreté ailleurs.",
    price: 26000,
    collection: "the-essentials",
    concerns: ["combination", "dehydration"],
    draft: true,
  },
  {
    handle: "glycopeel-concentrate",
    name: "The Glycopeel Concentrate",
    name_fr: "Le Concentré Glycopeel",
    subtitle: "Peeling Concentrate",
    description: "A resurfacing concentrate to renew the skin's surface, refine texture and rekindle radiance.",
    description_fr: "Un concentré pour renouveler la surface de la peau, affiner la texture et rallumer l'éclat.",
    price: 58000,
    collection: "the-essentials",
    concerns: ["dullness", "hyperpigmentation"],
    draft: true,
  },
  {
    handle: "face-sunscreen-spf50",
    name: "Face Sunscreen SPF 50+",
    name_fr: "La Crème Solaire Visage SPF 50+",
    subtitle: "Sun Care · 50 ml",
    description: "The final step, indispensable — high protection against UVA/UVB rays to preserve skin longevity.",
    description_fr: "La dernière étape, indispensable — une haute protection contre les UVA et UVB pour préserver la longévité de la peau.",
    price: 9000,
    collection: "the-essentials",
    concerns: ["all"],
    draft: true,
  },

  // ── SIGNATURE / LIMITED ─────────────────────────────────────────────────
  {
    handle: "diamond-glow-serum",
    name: "Diamond Glow Serum",
    name_fr: "Sérum Visage Or Grand Cru",
    subtitle: "Face Serum · 30 ml",
    description: "The maison's luminous signature — a serum of rare radiance. [draft]",
    description_fr: "La signature lumineuse de la maison — un sérum de rare radiance. [draft]",
    price: 61500,
    collection: "haute-couture",
    concerns: ["dullness"],
    draft: true,
  },
  {
    handle: "hyperpigmented-skin-solution",
    name: "Hyperpigmented Skin Solution",
    name_fr: "La Solution Peaux Hyperpigmentées",
    subtitle: "Personalised Programme",
    description: "A targeted programme to even tone and fade hyperpigmentation, composed for your skin.",
    description_fr: "Un programme ciblé pour unifier le teint et atténuer l'hyperpigmentation, composé pour votre peau.",
    price: 164000,
    collection: "haute-couture",
    concerns: ["hyperpigmentation"],
    draft: true,
  },

  // ── COLLECTIONS (bundles) ───────────────────────────────────────────────
  {
    handle: "essential-collection",
    name: "Essential Collection",
    name_fr: "La Collection Les Essentiels",
    subtitle: "The Collection",
    description: "The foundation ritual — cleanse, tone, hydrate. The essentials, made exquisite.",
    description_fr: "Le rituel fondamental — nettoyer, tonifier, hydrater. L'essentiel, fait exquis.",
    price: 36000,
    collection: "the-essentials",
    concerns: ["all"],
    draft: true,
  },
  {
    handle: "ultimate-renewal-collection",
    name: "Ultimate Renewal Collection",
    name_fr: "La Collection de Renouvellement Ultime",
    subtitle: "The Collection",
    description: "The complete renewal ritual for mature skin — the maison's most complete programme.",
    description_fr: "Le rituel de renouvellement complet pour peau mature — le programme le plus complet de la maison.",
    price: 83000,
    collection: "time-renew",
    concerns: ["finelines", "mature"],
    draft: true,
  },
  {
    handle: "timeless-eyes-collection",
    name: "Timeless Eyes Collection",
    name_fr: "La Collection Yeux Intemporels",
    subtitle: "The Collection",
    description: "A dedicated ritual for the eye contour — de-puff, brighten, smooth.",
    description_fr: "Un rituel dédié au contour des yeux — décongestionner, éclairer, lisser.",
    price: 42000,
    collection: "the-essentials",
    concerns: ["dark-circles", "finelines"],
    draft: true,
  },
];