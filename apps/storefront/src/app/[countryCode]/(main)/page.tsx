import { Metadata } from "next"
import Image from "next/image"

import Hero from "@modules/home/components/hero"
import { listProducts } from "@lib/data/products"
import ProductPreview from "@modules/products/components/product-preview"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getRegion, listRegions } from "@lib/data/regions"
import { getServerT } from "@lib/i18n/server"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"

export const dynamic = "force-dynamic"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  return {
    title:
      "Dr Burgener Switzerland — Swiss Longevity Skincare & Haute Couture",
    description:
      "The Swiss maison of longevity skincare. Bespoke Haute Couture formulas, science-led rituals and a clinic in Lausanne — chosen by the world's finest hotel spas.",
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

const DESTINATIONS = [
  {
    eyebrowKey: "home.dest.gifts.eyebrow",
    titleKey: "home.dest.gifts.title",
    ctaKey: "home.dest.gifts.cta",
    href: "/categories/gifts",
    img: "https://drburgener.com/wp-content/uploads/2024/05/Essential-Collection-2.jpg",
  },
  {
    eyebrowKey: "home.dest.face.eyebrow",
    titleKey: "home.dest.face.title",
    ctaKey: "home.dest.face.cta",
    href: "/categories/face",
    img: "https://drburgener.com/wp-content/uploads/2026/05/Diamond-Glow-Serum.jpg",
  },
  {
    eyebrowKey: "home.dest.solutions.eyebrow",
    titleKey: "home.dest.solutions.title",
    ctaKey: "home.dest.solutions.cta",
    href: "/categories/skincare-solutions",
    img: "https://drburgener.com/wp-content/uploads/2024-05-13-Glyco-Peel-Concentrate.jpg",
  },
]

const MAISON_IMG =
  "https://drburgener.com/wp-content/uploads/2024/05/COLLAGEN-INTENSE-FACE-CREAM.jpg"

// Triptyque lifestyle — photos campagne du site actuel (GET vérifié 200).
const CAMPAIGN = [
  {
    eyebrowKey: "home.campaign.timeRenew",
    captionKey: "home.campaign.caption1",
    img: "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW6.jpeg",
  },
  {
    eyebrowKey: "home.campaign.mySkin",
    captionKey: "home.campaign.caption2",
    img: "https://drburgener.com/wp-content/uploads/2025/12/My-skin.jpg",
  },
  {
    eyebrowKey: "home.campaign.timeRenew",
    captionKey: "home.campaign.caption3",
    img: "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW10.jpeg",
  },
]

const CRAFT_IMG =
  "https://drburgener.com/wp-content/uploads/2026/05/My-skin-x-caroline-1-2000x1792.jpg"

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params

  const t = await getServerT()

  const region = await getRegion(countryCode)
  if (!region) return null

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { limit: 8 },
  })
  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length ? { hasMerchantReturnPolicy: returnPolicies } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />

      <Hero />

      {/* ── Manifesto ── */}
      <section className="bg-ivory py-20 small:py-32">
        <div className="content-container">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="mb-7 flex items-center justify-center gap-3 text-[0.62rem] font-medium uppercase tracking-[0.34em] text-gold-deep">
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
              {t("home.manifesto.eyebrow")}
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
            </p>
            <p className="font-display text-[1.55rem] font-light leading-[1.4] text-ink small:text-4xl small:leading-[1.3]">
              {t("home.manifesto.title")}
            </p>
            <div className="mx-auto mt-9 h-px w-16 bg-gold-soft" aria-hidden="true" />
            <p className="mx-auto mt-9 max-w-xl text-[0.85rem] leading-relaxed text-ink-soft">
              {t("home.manifesto.copy")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── Explore the maison ── */}
      <section className="bg-ivory-deep py-16 small:py-24">
        <div className="content-container">
          <Reveal className="mb-11 text-center">
            <p className="mb-3 text-[0.62rem] font-medium uppercase tracking-[0.32em] text-gold-deep">
              {t("home.destinations.eyebrow")}
            </p>
            <h2 className="font-display text-3xl font-light text-ink small:text-[2.75rem]">
              {t("home.destinations.title")}
            </h2>
          </Reveal>
          <RevealGroup className="grid grid-cols-1 gap-5 small:grid-cols-3">
            {DESTINATIONS.map((d) => (
              <LocalizedClientLink
                key={d.href}
                href={d.href}
                className="group relative block overflow-hidden"
              >
                <div className="relative aspect-[3/4] w-full">
                  <Image
                    src={d.img}
                    alt={t(d.titleKey)}
                    fill
                    quality={75}
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-noir/80 via-noir/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-left">
                    <p className="text-[0.56rem] font-medium uppercase tracking-[0.3em] text-gold-soft">
                      {t(d.eyebrowKey)}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-light text-white small:text-3xl">
                      {t(d.titleKey)}
                    </h3>
                    <p className="mt-3 flex items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-white/85">
                      {t(d.ctaKey)}
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </p>
                  </div>
                </div>
              </LocalizedClientLink>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── The Collection ── */}
      <section className="bg-ivory py-16 small:py-24">
        <div className="content-container">
          <Reveal className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="mb-3 flex items-center gap-3 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-gold-deep">
                <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
                {t("home.collection.eyebrow")}
              </p>
              <h2 className="font-display text-3xl font-light leading-tight text-ink small:text-5xl">
                {t("home.collection.title")}
              </h2>
            </div>
            <LocalizedClientLink
              href="/store"
              className="shrink-0 border-b border-ink pb-1 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-gold hover:text-gold-deep"
            >
              {t("common.viewAll")}
            </LocalizedClientLink>
          </Reveal>
          <RevealGroup
            as="ul"
            className="grid grid-cols-2 gap-x-6 gap-y-14 small:grid-cols-3 lg:grid-cols-4"
          >
            {products.map((product) => (
              <li key={product.id}>
                <ProductPreview product={product} region={region} />
              </li>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── The Campaign — triptyque lifestyle ── */}
      <section className="bg-ivory-deep py-16 small:py-24" data-testid="campaign-section">
        <div className="content-container">
          <Reveal className="mb-11 text-center">
            <p className="mb-3 text-[0.62rem] font-medium uppercase tracking-[0.32em] text-gold-deep">
              {t("home.campaign.eyebrow")}
            </p>
            <h2 className="font-display text-3xl font-light text-ink small:text-[2.75rem]">
              {t("home.campaign.title")}
            </h2>
          </Reveal>
          <RevealGroup className="grid grid-cols-1 gap-6 small:grid-cols-3">
            {CAMPAIGN.map((c) => (
              <figure key={c.img} className="group">
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <Image
                    src={c.img}
                    alt={t(c.captionKey)}
                    fill
                    quality={75}
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
                  />
                </div>
                <figcaption className="mt-5 text-center">
                  <p className="text-[0.58rem] font-medium uppercase tracking-[0.3em] text-gold-deep">
                    {t(c.eyebrowKey)}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {t(c.captionKey)}
                  </p>
                </figcaption>
              </figure>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── The Savoir-faire ── */}
      <section className="bg-ivory py-16 small:py-24" data-testid="savoir-faire-section">
        <div className="content-container">
          <RevealGroup className="grid grid-cols-1 items-center gap-12 small:grid-cols-2 small:gap-16">
            <div className="relative aspect-[4/3] w-full overflow-hidden small:aspect-[4/5]">
              <Image
                src={CRAFT_IMG}
                alt="Dr Burgener Switzerland — Vitamin C pearls composed in small batches"
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div>
              <p className="mb-5 flex items-center gap-3 text-[0.62rem] font-medium uppercase tracking-[0.32em] text-gold-deep">
                <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
                {t("home.craft.eyebrow")}
              </p>
              <h2 className="font-display text-3xl font-light leading-tight text-ink small:text-5xl">
                {t("home.craft.title")}
              </h2>
              <p className="mt-6 max-w-md text-[0.9rem] leading-relaxed text-ink-soft">
                {t("home.craft.copy")}
              </p>
              <LocalizedClientLink
                href="/categories/luxurious-vitamin-c-radiance-skincare"
                className="mt-9 inline-flex min-h-[48px] items-center justify-center border border-ink px-9 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-ink transition-colors duration-300 hover:border-gold-deep hover:bg-gold-deep hover:text-white"
              >
                {t("home.craft.cta")}
              </LocalizedClientLink>
            </div>
          </RevealGroup>
        </div>
      </section>

      {/* ── The Burgener Clinic ── */}
      <section className="bg-noir py-20 text-white small:py-28">
        <div className="content-container">
          <RevealGroup className="grid grid-cols-1 items-center gap-12 small:grid-cols-2 small:gap-16">
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image
                src={MAISON_IMG}
                alt="Dr Burgener Switzerland — bespoke skincare"
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div>
              <p className="mb-5 flex items-center gap-3 text-[0.62rem] font-medium uppercase tracking-[0.32em] text-gold-soft">
                <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
                {t("home.clinic.eyebrow")}
              </p>
              <h2 className="font-display text-3xl font-light leading-tight text-white small:text-5xl">
                {t("home.clinic.title")}
              </h2>
              <p className="mt-6 max-w-md text-[0.9rem] leading-relaxed text-white/70">
                {t("home.clinic.copy")}
              </p>
              <LocalizedClientLink
                href="/contact"
                className="mt-9 inline-flex min-h-[48px] items-center justify-center border border-gold bg-gold px-9 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:border-gold-deep hover:bg-gold-deep"
              >
                {t("home.clinic.cta")}
              </LocalizedClientLink>
            </div>
          </RevealGroup>
        </div>
      </section>
    </>
  )
}