import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getSpaDetail, getSpaPartners, type SpaEntry } from "@lib/content/editorial/spas"
import type { SpaDetail } from "@lib/content/editorial/types"
import { listRegions } from "@lib/data/regions"
import { getServerT } from "@lib/i18n/server"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"

/**
 * Page d'un spa partenaire — `/[countryCode]/maison/spas/<slug>` (miroir des
 * pages drburgener.com/spas/<pays>/<hôtel>/). Contenu : description traduite
 * du fichier de langue (×10) + texte long du site d'origine en EN/FR
 * uniquement (jamais de repli anglais dans une autre langue).
 */

/** Pays (libellé anglais de en.ts) → ISO 3166-1 alpha-2, pour le JSON-LD. */
const COUNTRY_ISO: Record<string, string> = {
  switzerland: "CH",
  france: "FR",
  "united-kingdom": "GB",
  "united-arab-emirates": "AE",
  "saudi-arabia": "SA",
  qatar: "QA",
  bahrain: "BH",
  kuwait: "KW",
  lebanon: "LB",
  turkiye: "TR",
  morocco: "MA",
  maldives: "MV",
  "hong-kong": "HK",
  japan: "JP",
  singapore: "SG",
  thailand: "TH",
  "united-states": "US",
}

const SPAS_PATH = "/maison/spas"

/** Coupe à ≤ max caractères sur une frontière de mot (ou de caractère pour CJK). */
function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  const space = cut.lastIndexOf(" ")
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.、，。]+$/, "") + "…"
}

async function findSpa(slug: string) {
  const data = await getSpaPartners()
  const spa = data.partners.find((p) => p.slug === slug)
  return { ...data, spa }
}

export async function spaMetadata(countryCode: string, slug: string): Promise<Metadata> {
  const { spa } = await findSpa(slug)
  if (!spa) return {}
  const origin = await getSiteOrigin()
  const path = `${SPAS_PATH}/${spa.slug}`
  const url = `${origin}/${countryCode}${path}`
  const title = `${spa.name} — ${spa.city} | ${STORE_NAME}`
  const description = clip(spa.description)
  // hreflang : même schéma que l'accueil / les fiches produit (une URL par pays
  // servi) ; backend injoignable → canonical seul plutôt qu'une erreur.
  const codes = await listRegions()
    .then(listCountryCodes)
    .catch(() => [] as string[])
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: codes.length
        ? {
            ...Object.fromEntries(
              codes.map((code) => [`en-${code.toUpperCase()}`, `${origin}/${code}${path}`])
            ),
            "x-default": `${origin}/ch${path}`,
          }
        : undefined,
    },
    openGraph: {
      title,
      description,
      url,
      images: spa.image ? [`${origin}${spa.image.src}`] : [],
    },
  }
}

function SpaImage({ spa, eager = false, className = "" }: { spa: SpaEntry; eager?: boolean; className?: string }) {
  if (!spa.image?.src.startsWith("/media/")) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={spa.image.src}
      alt={spa.image.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      className={`h-full w-full object-cover ${className}`}
    />
  )
}

function SpaDetailCopy({ detail, eyebrow }: { detail: SpaDetail; eyebrow: string }) {
  return (
    <section className="content-container section border-t border-hairline" data-testid="spa-detail">
      <div className="mx-auto max-w-[680px]">
        <p className="t-eyebrow">{eyebrow}</p>
        <div className="mt-8 space-y-12">
          {detail.blocks.map((b, i) => (
            <Reveal key={i}>
              {b.heading && <h2 className="t-block-title text-balance">{b.heading}</h2>}
              <div className={`space-y-5 ${b.heading ? "mt-5" : ""}`}>
                {b.nodes.map((n, k) =>
                  n.type === "p" ? (
                    <p key={k} className="t-body text-pretty">
                      {n.text}
                    </p>
                  ) : (
                    <ul key={k} className="divide-y divide-hairline border-y border-hairline">
                      {n.items.map((it, j) => (
                        <li key={j} className="py-5">
                          <h3 className="t-body font-medium text-ink">{it.term}</h3>
                          <p className="t-body mt-2 text-pretty">{it.text}</p>
                        </li>
                      ))}
                    </ul>
                  )
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function SpaCard({ spa, discover }: { spa: SpaEntry; discover: string }) {
  return (
    <LocalizedClientLink
      href={`${SPAS_PATH}/${spa.slug}`}
      className="group block"
      data-testid="spa-rail-card"
    >
      <div className="aspect-[4/3] overflow-hidden bg-ivory-deep">
        <SpaImage
          spa={spa}
          className="transition-transform duration-900 ease-luxury group-hover:scale-[1.03]"
        />
      </div>
      <p className="t-label mt-5">{spa.city}</p>
      <h3 className="t-item-title mt-2 transition-colors duration-200 group-hover:text-gold-deep">
        {spa.name}
      </h3>
      <span className="t-link mt-3">{discover}</span>
    </LocalizedClientLink>
  )
}

export async function SpaPageTemplate({ countryCode, slug }: { countryCode: string; slug: string }) {
  const { content, locale, partners, spa } = await findSpa(slug)
  if (!spa) notFound()
  const [t, detail, origin] = await Promise.all([
    getServerT(),
    getSpaDetail(locale, spa.slug),
    getSiteOrigin(),
  ])
  const L = content.labels
  const spasPage = content.maison.spas
  const spasLabel = spasPage?.navLabel || spasPage?.eyebrow || L.maison
  const countryHref = `${SPAS_PATH}?country=${spa.countrySlug}#spa-finder`

  const sameCountry = partners.filter((p) => p.countrySlug === spa.countrySlug && p.slug !== spa.slug)
  const idx = partners.findIndex((p) => p.slug === spa.slug)
  const others = sameCountry.length
    ? sameCountry.slice(0, 4)
    : [1, 2, 3, 4].map((k) => partners[(idx + k) % partners.length]).filter((p) => p.slug !== spa.slug)

  const url = `${origin}/${countryCode}${SPAS_PATH}/${spa.slug}`
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DaySpa",
    "@id": `${url}#spa`,
    name: spa.name,
    description: spa.description,
    url,
    image: spa.image ? `${origin}${spa.image.src}` : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: spa.city,
      addressCountry: COUNTRY_ISO[spa.countrySlug] ?? spa.country,
    },
    brand: { "@type": "Brand", name: STORE_NAME },
  }

  return (
    <article className="bg-ivory-paper" data-testid="spa-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="breadcrumb" className="content-container py-5">
        <ol className="t-label flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <LocalizedClientLink href="/maison" className="hover:text-gold-deep">
              {L.maison}
            </LocalizedClientLink>
          </li>
          <li aria-hidden>/</li>
          <li>
            <LocalizedClientLink href={SPAS_PATH} className="hover:text-gold-deep">
              {spasLabel}
            </LocalizedClientLink>
          </li>
          <li aria-hidden>/</li>
          <li className="text-ink-soft" aria-current="page">
            {spa.name}
          </li>
        </ol>
      </nav>

      <header className="content-container pb-16 pt-4 small:pb-24 small:pt-8">
        <div className="grid items-center gap-10 small:grid-cols-2 small:gap-16 large:gap-24">
          {spa.image && (
            <div className="aspect-[4/3] w-full overflow-hidden bg-ivory-deep">
              <SpaImage spa={spa} eager />
            </div>
          )}
          <div className={spa.image ? "" : "small:col-span-2 mx-auto max-w-[680px] text-center"}>
            <p className="t-eyebrow">{t("spas.detail.eyebrow")}</p>
            <h1 className="t-page-title mt-4 text-balance">{spa.name}</h1>
            <p className="t-label mt-4">
              {spa.city} · {spa.country}
            </p>
            <p className="t-body mt-6 max-w-[560px] text-pretty">{spa.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LocalizedClientLink
                href={countryHref}
                className={buttonVariants({ variant: "secondary" })}
              >
                {t("spas.detail.allInCountry", { country: spa.country })}
              </LocalizedClientLink>
            </div>
          </div>
        </div>
      </header>

      {detail && <SpaDetailCopy detail={detail} eyebrow={t("spas.detail.experience")} />}

      <section className="content-container section border-t border-hairline" data-testid="spa-cta">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 small:grid-cols-2 small:gap-8">
          <div className="panel-quiet flex flex-col items-start gap-y-4">
            <p className="t-eyebrow">{t("home.world.spasEyebrow")}</p>
            <h2 className="t-block-title">{t("home.world.spasTitle")}</h2>
            <p className="t-body">{t("home.world.spasCopy")}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <LocalizedClientLink
                href={countryHref}
                className={buttonVariants({ variant: "primary" })}
              >
                {t("spas.detail.allInCountry", { country: spa.country })}
              </LocalizedClientLink>
              <LocalizedClientLink href={`${SPAS_PATH}#spa-finder`} className="t-link">
                {t("home.world.spasCta")}
              </LocalizedClientLink>
            </div>
          </div>
          <div className="panel-quiet flex flex-col items-start gap-y-4">
            <p className="t-eyebrow">{t("spas.detail.homeEyebrow")}</p>
            <h2 className="t-block-title">{t("plp.help.consult")}</h2>
            <p className="t-body">{t("plp.help.consultCopy")}</p>
            <LocalizedClientLink
              href="/consultation"
              className={buttonVariants({ variant: "secondary", className: "mt-2" })}
            >
              {t("plp.help.consultCta")}
            </LocalizedClientLink>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="content-container section border-t border-hairline" data-testid="spa-rail">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="t-section-title">
              {sameCountry.length
                ? t("spas.detail.otherInCountry", { country: spa.country })
                : t("spas.detail.otherSpas")}
            </h2>
            <LocalizedClientLink href={`${SPAS_PATH}#spa-finder`} className="t-link">
              {t("home.world.spasCta")}
            </LocalizedClientLink>
          </Reveal>
          <RevealGroup className="no-scrollbar -mx-6 mt-10 flex snap-x snap-mandatory scroll-px-6 gap-x-4 overflow-x-auto px-6 pb-2 small:mx-0 small:grid small:grid-cols-4 small:gap-x-6 small:overflow-visible small:px-0">
            {others.map((p) => (
              <div key={p.slug} className="w-[72%] shrink-0 snap-start xsmall:w-[44%] small:w-auto">
                <SpaCard spa={p} discover={L.discover} />
              </div>
            ))}
          </RevealGroup>
        </section>
      )}
    </article>
  )
}
