import { Suspense } from "react"

import { getServerT } from "@lib/i18n/server"
import type { TFunc } from "@lib/i18n/core"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import PanelImage from "@modules/layout/components/panel-image"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"
import LocaleSwitcher from "@modules/layout/components/locale-switcher"
import { getEditorial } from "@lib/content/editorial"
import Wordmark from "@modules/layout/components/wordmark"
import MegaNav from "@modules/layout/components/mega-nav"

// labelKey/titleKey = clés i18n ; label/title = chaînes déjà résolues
// (menu « La Maison », alimenté par le contenu éditorial localisé).
type MenuLink = { labelKey?: string; label?: string; handle: string; href?: string }
type MenuColumn = { titleKey?: string; title?: string; links: MenuLink[] }

const SKINCARE_COLUMNS: MenuColumn[] = [
  {
    titleKey: "nav.mega.byRitual",
    links: [
      { labelKey: "nav.link.cleansing", handle: "skin-cleansing" },
      { labelKey: "nav.link.serums", handle: "luxury-facial-serums" },
      { labelKey: "nav.link.masks", handle: "luxury-face-masks" },
      { labelKey: "nav.link.peelings", handle: "luxury-facial-peelings" },
      { labelKey: "nav.link.moisturisers", handle: "cream" },
      { labelKey: "nav.link.eyeContour", handle: "eye-contour" },
      { labelKey: "nav.link.sunscreen", handle: "luxury-sunscreen-products" },
      { labelKey: "nav.link.bodyCare", handle: "body-care" },
    ],
  },
  {
    titleKey: "nav.mega.byConcern",
    links: [
      { labelKey: "nav.link.fineLines", handle: "fineline-and-wrinkles" },
      { labelKey: "nav.link.dehydration", handle: "dehydration" },
      { labelKey: "nav.link.dullness", handle: "dullness" },
      { labelKey: "nav.link.pigmentation", handle: "hyperpigmentation" },
      { labelKey: "nav.link.redness", handle: "redness" },
      { labelKey: "nav.link.acne", handle: "acne-breakout" },
      { labelKey: "nav.link.darkCircles", handle: "dark-circles" },
    ],
  },
  {
    titleKey: "nav.mega.skinProfiles",
    links: [
      { labelKey: "nav.link.drySkin", handle: "dry-skin" },
      { labelKey: "nav.link.matureSkin", handle: "mature-skin" },
      { labelKey: "nav.link.sensitiveSkin", handle: "sensitive-skin" },
      { labelKey: "nav.link.oilySkin", handle: "oily-skin" },
      { labelKey: "nav.link.allSkinTypes", handle: "all-skin-types" },
      { labelKey: "nav.link.supplements", handle: "nutritional-supplements" },
    ],
  },
]

const GIFTS_COLUMNS: MenuColumn[] = [
  {
    titleKey: "nav.mega.giftsCol",
    links: [
      { labelKey: "nav.link.allGifts", handle: "gifts" },
      { labelKey: "nav.link.limitedEditions", handle: "limited-editions" },
      { labelKey: "nav.link.giftSets", handle: "set" },
    ],
  },
]

const COLLECTIONS_COLUMNS: MenuColumn[] = [
  {
    titleKey: "nav.mega.signatureLines",
    links: [
      { labelKey: "nav.link.timeRenew", handle: "time-renew" },
      { labelKey: "nav.link.cleansingLine", handle: "cleansing-line" },
      { labelKey: "nav.link.eyeContourLine", handle: "the-eye-contour-line" },
    ],
  },
  {
    titleKey: "nav.mega.luxurious",
    links: [
      { labelKey: "nav.link.hydrating", handle: "luxurious-hydrating-skincare" },
      { labelKey: "nav.link.lifting", handle: "luxurious-lifting-skincare" },
      {
        labelKey: "nav.link.vitaminC",
        handle: "luxurious-vitamin-c-radiance-skincare",
      },
    ],
  },
]

// Images éditoriales vérifiées (chargement navigateur confirmé, CDN drburgener.com).
const MENU_IMAGES = {
  skincare:
    "/media/2026/12/TIMERENEW6.webp",
  gifts: "/media/2026/12/TIMERENEW10.webp",
  collections:
    "/media/2026/05/My-skin-x-caroline-1-2000x1792.webp",
  maison: "/media/2026/12/TIMERENEW5.webp",
}

// Chaîne de repli si le CDN refuse une image pour un fingerprint donné.
const MENU_FALLBACKS = [
  "/media/2026/12/TIMERENEW5.webp",
  "/media/2025/12/My-skin.webp",
]

// Typographie unifiée de TOUTES les utilitaires du header
// (navigation, langue, account, panier) — même corps, même tracking.
const UTILITY_CLASS =
  "text-2xs font-medium uppercase tracking-caps text-ink-soft transition-colors duration-200 hover:text-gold-deep"

type MegaMenu = {
  testId: string
  labelKey: string
  href: string
  eyebrowKey: string
  titleKey: string
  copyKey: string
  ctaKey: string
  ctaHref: string
  /** surcharges déjà traduites (menu éditorial) */
  text?: { label: string; eyebrow: string; title: string; copy: string; cta: string }
  columns: MenuColumn[]
  image: string
  /** préfixes de route rattachés à l'entrée (soulignement « page courante ») */
  match?: string[]
  fallbacks: string[]
  imageAlt: string
  imageCaption: string
}

const MEGA_MENUS: MegaMenu[] = [
  {
    testId: "nav-skincare",
    labelKey: "nav.skincare",
    href: "/categories/face",
    eyebrowKey: "nav.mega.skincare.eyebrow",
    titleKey: "nav.mega.skincare.title",
    copyKey: "nav.mega.skincare.copy",
    ctaKey: "nav.mega.skincare.cta",
    ctaHref: "/categories/face",
    columns: SKINCARE_COLUMNS,
    match: ["/categories/face", ...SKINCARE_COLUMNS.flatMap((c) => c.links.map((l) => `/categories/${l.handle}`))],
    image: MENU_IMAGES.skincare,
    fallbacks: MENU_FALLBACKS,
    imageAlt: "Time Renew serum — Dr Burgener Switzerland",
    imageCaption: "Time Renew · Astaxanthin",
  },
  {
    testId: "nav-gifts",
    labelKey: "nav.gifts",
    href: "/categories/gifts",
    eyebrowKey: "nav.mega.gifts.eyebrow",
    titleKey: "nav.mega.gifts.title",
    copyKey: "nav.mega.gifts.copy",
    ctaKey: "nav.mega.gifts.cta",
    ctaHref: "/categories/gifts",
    columns: GIFTS_COLUMNS,
    match: GIFTS_COLUMNS.flatMap((c) => c.links.map((l) => `/categories/${l.handle}`)),
    image: MENU_IMAGES.gifts,
    fallbacks: MENU_FALLBACKS,
    imageAlt: "Dr Burgener limited edition gift set",
    imageCaption: "Limited Editions",
  },
  {
    testId: "nav-collections",
    labelKey: "nav.collections",
    href: "/store",
    eyebrowKey: "nav.mega.collections.eyebrow",
    titleKey: "nav.mega.collections.title",
    copyKey: "nav.mega.collections.copy",
    ctaKey: "nav.mega.collections.cta",
    ctaHref: "/store",
    columns: COLLECTIONS_COLUMNS,
    match: ["/store", "/collections", ...COLLECTIONS_COLUMNS.flatMap((c) => c.links.map((l) => `/categories/${l.handle}`))],
    image: MENU_IMAGES.collections,
    fallbacks: MENU_FALLBACKS,
    imageAlt: "My Skin × Caroline campaign",
    imageCaption: "My Skin × Caroline",
  },
]

/**
 * Panneau méga-menu pleine largeur, façon Louis Vuitton :
 * colonne éditoriale (serif + copy + CTA) | colonnes de liens | image campagne.
 * Animation Apple : drop + fade du panneau (ease-luxury 500 ms), colonnes
 * en cascade (transitionDelay 120/200/280 ms), image qui se settle
 * (scale 1.04 → 1, 700 ms, delay 150 ms). Accessible au focus clavier.
 */
function MegaPanel({ menu, t }: { menu: MegaMenu; t: TFunc }) {
  return (
    <div data-testid="mega-panel">
      <div className="border-t border-gold/40 bg-ivory-paper shadow-[0_20px_40px_-20px_rgba(20,17,12,0.12)]">
        <div
          aria-hidden
          className="h-px bg-gradient-to-r from-transparent via-gold-soft to-transparent"
        />
        <div className="content-container grid grid-cols-[minmax(200px,0.9fr)_minmax(0,2fr)_minmax(260px,0.85fr)]">
          {/* Colonne éditoriale */}
          <div className="translate-y-3 py-12 pr-8 opacity-0 transition-all delay-75 duration-500 ease-luxury group-data-[open=true]/mega:translate-y-0 group-data-[open=true]/mega:opacity-100">
            <p className="t-eyebrow">
              {menu.text?.eyebrow ?? t(menu.eyebrowKey)}
            </p>
            <h3 className="mt-3 font-display text-3xl font-light leading-tight text-ink">
              {menu.text?.title ?? t(menu.titleKey)}
            </h3>
            <p className="mt-4 max-w-[28ch] text-meta leading-relaxed text-ink-soft">
              {menu.text?.copy ?? t(menu.copyKey)}
            </p>
            <LocalizedClientLink
              href={menu.ctaHref}
              className="group/cta mt-7 inline-flex items-center gap-2 t-eyebrow transition-colors hover:text-ink"
            >
              {menu.text?.cta ?? t(menu.ctaKey)}
              <span
                aria-hidden
                className="transition-transform duration-300 group-hover/cta:translate-x-1"
              >
                →
              </span>
            </LocalizedClientLink>
          </div>

          {/* Colonnes de liens — cascade */}
          <div
            className="grid gap-x-8 border-x border-hairline px-10 py-12"
            style={{
              gridTemplateColumns: `repeat(${menu.columns.length}, minmax(0, 1fr))`,
            }}
          >
            {menu.columns.map((col, i) => (
              <div
                key={col.titleKey ?? col.title}
                className="translate-y-3 opacity-0 transition-all duration-500 ease-luxury group-data-[open=true]/mega:translate-y-0 group-data-[open=true]/mega:opacity-100"
                style={{ transitionDelay: `${120 + i * 80}ms` }}
              >
                <p className="mb-5 t-eyebrow">
                  {col.title ?? t(col.titleKey!)}
                </p>
                <ul className="space-y-[0.7rem]">
                  {col.links.map((l) => (
                    <li key={l.handle}>
                      <LocalizedClientLink
                        href={l.href ?? `/categories/${l.handle}`}
                        className="text-meta text-ink-soft transition-colors duration-200 hover:text-gold-deep"
                      >
                        {l.label ?? t(l.labelKey!)}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Image campagne — settle Apple */}
          <div className="relative min-h-[400px] scale-[1.04] opacity-0 transition-all delay-150 duration-700 ease-luxury group-data-[open=true]/mega:scale-100 group-data-[open=true]/mega:opacity-100">
            <PanelImage
              src={menu.image}
              fallbacks={menu.fallbacks}
              alt={menu.imageAlt}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-noir/70 via-noir/25 to-transparent p-6">
              <p className="font-display text-lg font-light tracking-wide text-champagne">
                {menu.imageCaption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Méga-menu « La Maison » : univers de marque (maison, rituels, journal),
 * libellés issus du contenu éditorial localisé — aucune chaîne en dur.
 */
async function maisonMenu(): Promise<MegaMenu> {
  const { content } = await getEditorial()
  const L = content.labels
  const col = (
    title: string,
    base: string,
    pages: Record<string, { navLabel?: string; title: string }>,
    extra: MenuLink[] = []
  ): MenuColumn => ({
    title,
    links: [
      ...Object.entries(pages).map(([slug, p]) => ({
        handle: `${base}-${slug}`,
        href: `/${base}/${slug}`,
        label: p.navLabel || p.title,
      })),
      ...extra,
    ],
  })
  return {
    testId: "nav-maison",
    labelKey: "",
    href: "/maison",
    eyebrowKey: "",
    titleKey: "",
    copyKey: "",
    ctaKey: "",
    ctaHref: "/consultation",
    text: {
      label: L.maison,
      eyebrow: L.maison,
      title: content.consultation.title,
      copy: L.maisonIntro,
      cta: content.consultation.eyebrow,
    },
    columns: [
      col(L.maison, "maison", content.maison),
      col(L.rituals, "rituals", content.rituals, [
        {
          handle: "consultation",
          href: "/consultation",
          label: content.consultation.eyebrow,
        },
      ]),
      col(L.journal, "journal", content.journal),
    ],
    image: MENU_IMAGES.maison,
    match: ["/maison", "/rituals", "/journal", "/consultation"],
    fallbacks: MENU_FALLBACKS,
    imageAlt: "The Burgener Clinic — Lausanne",
    imageCaption: "Lausanne · 1955",
  }
}

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((r: StoreRegion[]) => r),
    listLocales(),
    getLocale(),
  ])
  const t = await getServerT()
  const maison = await maisonMenu()
  const menus = [...MEGA_MENUS, maison]
  const { content: editorial } = await getEditorial()
  const maisonItems = [
    { label: editorial.labels.rituals, href: "/rituals" },
    { label: editorial.consultation.eyebrow, href: "/consultation" },
    { label: editorial.labels.journal, href: "/journal" },
  ]

  return (
    <div className="sticky top-0 inset-x-0 z-header">
      {/* ── Announcement bar ── */}
      <div className="bg-noir text-champagne">
        <div className="content-container flex h-8 items-center justify-center gap-4 whitespace-nowrap text-2xs font-medium uppercase tracking-caps-lg small:tracking-caps-xl">
          <span>{t("announcement.delivery")}</span>
          <span className="hidden text-gold-soft xsmall:inline" aria-hidden>
            ·
          </span>
          <span className="hidden xsmall:inline">{t("announcement.samples")}</span>
          <span className="hidden text-gold-soft medium:inline" aria-hidden>
            ·
          </span>
          <span className="hidden medium:inline">
            {t("announcement.clinic")}
          </span>
        </div>
      </div>

      {/* ── Header ── */}
      <header className="relative border-b border-hairline bg-ivory/95 backdrop-blur-md">
        <div className="content-container grid h-[72px] grid-cols-[1fr_auto_1fr] items-center">
          {/* Left: menu mobile / méga-nav desktop */}
          <div className="flex items-center">
            <div className="small:hidden">
              <SideMenu
                regions={regions}
                locales={locales}
                currentLocale={currentLocale}
                maisonItems={maisonItems}
              />
            </div>

            <MegaNav
              items={menus.map((menu) => ({
                id: menu.testId,
                href: menu.href,
                label: menu.text?.label ?? t(menu.labelKey),
                match: menu.match,
                panel: <MegaPanel menu={menu} t={t} />,
              }))}
            />
          </div>

          {/* Center: wordmark */}
          <LocalizedClientLink
            href="/"
            className="flex flex-col items-center leading-none"
            data-testid="nav-store-link"
          >
            <Wordmark since={t("footer.since")} />
          </LocalizedClientLink>

          {/* Right: utilitaires — typographie unifiée */}
          <div className="flex items-center justify-end gap-x-1 small:gap-x-6">
            <Search />
            <LocaleSwitcher locales={locales ?? []} currentLocale={currentLocale} />
            <LocalizedClientLink
              className={`${UTILITY_CLASS} hidden small:inline`}
              href="/account"
              data-testid="nav-account-link"
            >
              {t("nav.account")}
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className={UTILITY_CLASS}
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  <span className="hidden small:inline">{t("nav.cart")} (0)</span>
                  <span className="small:hidden">{t("nav.cart")}</span>
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </div>
      </header>
    </div>
  )
}
