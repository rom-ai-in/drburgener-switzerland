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

type MenuLink = { labelKey: string; handle: string }
type MenuColumn = { titleKey: string; links: MenuLink[] }

const SKINCARE_COLUMNS: MenuColumn[] = [
  {
    titleKey: "nav.mega.byRitual",
    links: [
      { labelKey: "nav.link.cleansing", handle: "skin-cleansing" },
      { labelKey: "nav.link.serums", handle: "luxury-facial-serums" },
      { labelKey: "nav.link.masks", handle: "luxury-face-masks" },
      { labelKey: "nav.link.peelings", handle: "luxury-facial-peelings" },
      { labelKey: "nav.link.moisturisers", handle: "creams" },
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
    "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW6.jpeg",
  gifts: "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW10.jpeg",
  collections:
    "https://drburgener.com/wp-content/uploads/2026/05/My-skin-x-caroline-1-2000x1792.jpg",
}

// Chaîne de repli si le CDN refuse une image pour un fingerprint donné.
const MENU_FALLBACKS = [
  "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW5.jpeg",
  "https://drburgener.com/wp-content/uploads/2025/12/My-skin.jpg",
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
  columns: MenuColumn[]
  image: string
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
    <div
      data-testid="mega-panel"
      className="invisible absolute left-0 right-0 top-full z-50 -translate-y-2 opacity-0 transition-all duration-500 ease-luxury group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100"
    >
      <div className="border-t border-gold/40 bg-ivory-paper shadow-[0_20px_40px_-20px_rgba(20,17,12,0.12)]">
        <div
          aria-hidden
          className="h-px bg-gradient-to-r from-transparent via-gold-soft to-transparent"
        />
        <div className="content-container grid grid-cols-[minmax(200px,0.9fr)_minmax(0,2fr)_minmax(260px,0.85fr)]">
          {/* Colonne éditoriale */}
          <div className="translate-y-3 py-12 pr-8 opacity-0 transition-all delay-75 duration-500 ease-luxury group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <p className="text-2xs font-semibold uppercase tracking-caps-xl text-gold-deep">
              {t(menu.eyebrowKey)}
            </p>
            <h3 className="mt-3 font-display text-3xl font-light leading-tight text-ink">
              {t(menu.titleKey)}
            </h3>
            <p className="mt-4 max-w-[28ch] text-meta leading-relaxed text-ink-soft">
              {t(menu.copyKey)}
            </p>
            <LocalizedClientLink
              href={menu.ctaHref}
              className="group/cta mt-7 inline-flex items-center gap-2 text-2xs font-medium uppercase tracking-caps-lg text-gold-deep transition-colors hover:text-ink"
            >
              {t(menu.ctaKey)}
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
                key={col.titleKey}
                className="translate-y-3 opacity-0 transition-all duration-500 ease-luxury group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
                style={{ transitionDelay: `${120 + i * 80}ms` }}
              >
                <p className="mb-5 text-2xs font-semibold uppercase tracking-caps-xl text-gold-deep">
                  {t(col.titleKey)}
                </p>
                <ul className="space-y-[0.7rem]">
                  {col.links.map((l) => (
                    <li key={l.handle}>
                      <LocalizedClientLink
                        href={`/categories/${l.handle}`}
                        className="text-meta text-ink-soft transition-colors duration-200 hover:text-gold-deep"
                      >
                        {t(l.labelKey)}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Image campagne — settle Apple */}
          <div className="relative min-h-[400px] scale-[1.04] opacity-0 transition-all delay-150 duration-700 ease-luxury group-hover:scale-100 group-hover:opacity-100 group-focus-within:scale-100 group-focus-within:opacity-100">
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

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((r: StoreRegion[]) => r),
    listLocales(),
    getLocale(),
  ])
  const t = await getServerT()

  return (
    <div className="sticky top-0 inset-x-0 z-50">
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
              />
            </div>

            <nav className="hidden h-full small:flex" data-testid="desktop-nav">
              {MEGA_MENUS.map((menu, i) => (
                <div
                  key={menu.testId}
                  className={`group flex h-full items-center ${i > 0 ? "ml-8" : ""}`}
                >
                  <LocalizedClientLink
                    href={menu.href}
                    className={`${UTILITY_CLASS} group-hover:text-gold-deep`}
                    data-testid={menu.testId}
                  >
                    <span className="relative">
                      {t(menu.labelKey)}
                      <span
                        aria-hidden
                        className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-gold-deep transition-transform duration-500 ease-luxury group-hover:scale-x-100"
                      />
                    </span>
                  </LocalizedClientLink>
                  <MegaPanel menu={menu} t={t} />
                </div>
              ))}
            </nav>
          </div>

          {/* Center: wordmark */}
          <LocalizedClientLink
            href="/"
            className="flex flex-col items-center leading-none"
            data-testid="nav-store-link"
          >
            <span
              data-wordmark
              className="whitespace-nowrap font-display text-lg font-medium uppercase tracking-caps text-ink small:text-xl small:tracking-caps-lg"
            >
              Dr Burgener
            </span>
            <span
              data-wordmark
              className="mt-1.5 whitespace-nowrap text-wordmark font-medium uppercase tracking-caps-xl text-gold-deep"
            >
              {t("footer.since")}
            </span>
          </LocalizedClientLink>

          {/* Right: utilitaires — typographie unifiée */}
          <div className="flex items-center justify-end gap-x-1 small:gap-x-6">
            <Search />
            <LocaleSwitcher locales={locales} currentLocale={currentLocale} />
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
