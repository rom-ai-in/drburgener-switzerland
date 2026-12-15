import { Metadata } from "next"
import Image from "next/image"
import { buttonVariants } from "@modules/common/components/ui"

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
import FounderLetter from "@modules/home/components/founder-letter"
import GoodSkincare from "@modules/home/components/good-skincare"
import MaisonWorld from "@modules/home/components/maison-world"
import PressStrip from "@modules/home/components/press-strip"
import TreatmentFilms from "@modules/home/components/treatment-films"
import GiftIdeas from "@modules/home/components/gift-ideas"
import HauteCoutureBlock from "@modules/home/components/haute-couture"
import TimeRenewPush from "@modules/home/components/time-renew"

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

// Consultation à la clinique (Rue du Midi, Lausanne) — photo réelle de la maison
const MAISON_IMG =
  "https://drburgener.com/wp-content/uploads/2024/05/CliniqueBurgener-43-1-scaled.jpg"

// Triptyque lifestyle — photos campagne du site actuel (GET vérifié 200).
const CAMPAIGN = [
  {
    eyebrowKey: "home.campaign.timeRenew",
    captionKey: "home.campaign.caption1",
    img: "/media/2026/12/TIMERENEW6.webp",
  },
  {
    eyebrowKey: "home.campaign.mySkin",
    captionKey: "home.campaign.caption2",
    img: "/media/2025/12/My-skin.webp",
  },
  {
    eyebrowKey: "home.campaign.timeRenew",
    captionKey: "home.campaign.caption3",
    img: "/media/2026/12/TIMERENEW10.webp",
  },
]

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
      <section className="section bg-ivory small:py-32">
        <div className="content-container">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="t-eyebrow mb-7 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
              {t("home.manifesto.eyebrow")}
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
            </p>
            <p className="font-display text-2xl font-light leading-[1.4] text-ink small:text-4xl small:leading-[1.3]">
              {t("home.manifesto.title")}
            </p>
            <div className="mx-auto mt-9 h-px w-16 bg-gold-soft" aria-hidden="true" />
            <p className="mx-auto mt-9 max-w-xl t-body">
              {t("home.manifesto.copy")}
            </p>
          </Reveal>
        </div>
      </section>

      <TimeRenewPush region={region} />

      <GoodSkincare />

      <FounderLetter />

      <GiftIdeas />

      {/* ── The Collection ── */}
      <section className="section bg-ivory-deep">
        <div className="content-container">
          <Reveal className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="t-eyebrow mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
                {t("home.collection.eyebrow")}
              </p>
              <h2 className="t-section-title">
                {t("home.collection.title")}
              </h2>
            </div>
            <LocalizedClientLink
              href="/store"
              className="t-link shrink-0"
            >
              {t("common.viewAll")}
            </LocalizedClientLink>
          </Reveal>
          <RevealGroup
            as="ul"
            className="grid grid-cols-2 items-start gap-x-3 gap-y-12 small:grid-cols-4 small:gap-x-4 small:gap-y-16"
          >
            {products.map((product) => (
              <li key={product.id}>
                <ProductPreview product={product} region={region} />
              </li>
            ))}
          </RevealGroup>
        </div>
      </section>

      <HauteCoutureBlock />

      <TreatmentFilms />

      {/* ── The Campaign — triptyque lifestyle ── */}
      <section className="section bg-ivory" data-testid="campaign-section">
        <div className="content-container">
          <Reveal className="mb-11 text-center">
            <p className="t-eyebrow mb-4">
              {t("home.campaign.eyebrow")}
            </p>
            <h2 className="t-section-title">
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
                    className="object-cover transition-transform duration-900 ease-out group-hover:scale-105"
                  />
                </div>
                <figcaption className="mt-5 text-center">
                  <p className="t-eyebrow">
                    {t(c.eyebrowKey)}
                  </p>
                  <p className="mt-2 t-body">
                    {t(c.captionKey)}
                  </p>
                </figcaption>
              </figure>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ── The Burgener Clinic ── */}
      <section className="section bg-noir text-ivory">
        <div className="content-container">
          <RevealGroup className="grid grid-cols-1 items-center gap-12 small:grid-cols-2 small:gap-16">
            <div className="relative aspect-[3/2] w-full overflow-hidden">
              <Image
                src={MAISON_IMG}
                alt={t("home.alt.clinic")}
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div>
              <p className="mb-5 flex items-center gap-3 text-2xs font-medium uppercase tracking-caps-lg text-gold-soft">
                <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
                {t("home.clinic.eyebrow")}
              </p>
              <h2 className="t-section-title text-ivory">
                {t("home.clinic.title")}
              </h2>
              <p className="mt-6 max-w-md text-body leading-relaxed text-ivory/75">
                {t("home.clinic.copy")}
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <LocalizedClientLink
                  href="/maison/clinic"
                  className={buttonVariants({ variant: "inverse" })}
                >
                  {t("home.clinic.cta")}
                </LocalizedClientLink>
                <LocalizedClientLink
                  href="/consultation"
                  className="t-link text-ivory decoration-ivory hover:text-gold-soft hover:decoration-gold-soft"
                >
                  {t("home.clinic.book")}
                </LocalizedClientLink>
              </div>
            </div>
          </RevealGroup>
        </div>
      </section>

      <MaisonWorld />

      <PressStrip />
    </>
  )
}