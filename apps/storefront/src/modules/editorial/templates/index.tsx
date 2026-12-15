import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getEditorial } from "@lib/content/editorial"
import { withSpaSlugs } from "@lib/content/editorial/spas"
import { getServerT } from "@lib/i18n/server"
import Concierge from "@modules/contact/components/concierge"
import type {
  EditorialContent,
  EditorialPage,
} from "@lib/content/editorial/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"
import {
  EditorialCta,
  EditorialHero,
  EditorialSections,
} from "@modules/editorial/components/editorial-blocks"
import AddRitualToBag from "@modules/editorial/components/add-ritual-to-bag"
import { ritualStepHandles } from "@modules/editorial/ritual-handles"
import {
  EditorialPartners,
  EditorialPress,
  EditorialProducts,
} from "@modules/editorial/components/editorial-extras"

/** Menu des soins B-mediC (PDF du site actuel) + site de la clinique. */
async function ClinicResources() {
  const t = await getServerT()
  return (
    <section className="content-container section border-t border-hairline" data-testid="clinic-resources">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 small:grid-cols-2">
        <div className="panel flex flex-col items-start gap-y-4">
          <p className="t-eyebrow">B-mediC</p>
          <h2 className="t-block-title">{t("clinic.menu.title")}</h2>
          <p className="t-body">{t("clinic.menu.copy")}</p>
          <a
            href="/media/docs/20-05-2024_Drb_HC_MENU_B-MEDIC.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "secondary", className: "mt-2" })}
          >
            {t("clinic.menu.cta")}
          </a>
          <p className="t-meta">{t("clinic.menu.note")}</p>
        </div>
        <div className="panel flex flex-col items-start gap-y-4">
          <p className="t-eyebrow">maison-b.ch</p>
          <h2 className="t-block-title">{t("clinic.site.title")}</h2>
          <p className="t-body">{t("clinic.site.copy")}</p>
          <a
            href="https://maison-b.ch"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "secondary", className: "mt-2" })}
          >
            {t("clinic.site.cta")}
          </a>
        </div>
      </div>
    </section>
  )
}

/** Demande de programme Haute Couture (formulaire du site actuel). */
async function HauteCoutureRequest() {
  const t = await getServerT()
  return (
    <section className="content-container section border-t border-hairline" data-testid="haute-couture-request">
      <div className="mx-auto max-w-3xl">
        <p className="t-eyebrow">Haute Couture</p>
        <h2 className="t-section-title mt-4">{t("hc.request.title")}</h2>
        <p className="t-body mt-5 max-w-xl">{t("hc.request.copy")}</p>
        <div className="mt-12">
          <Concierge initialTopic="haute-couture" lockTopic />
        </div>
      </div>
    </section>
  )
}

export type EditorialGroup = "maison" | "rituals" | "journal"

const GROUP_PATH: Record<EditorialGroup, string> = {
  maison: "/maison",
  rituals: "/rituals",
  journal: "/journal",
}

function groupPages(content: EditorialContent, group: EditorialGroup) {
  return content[group] as Record<string, EditorialPage>
}

export async function editorialMetadata(
  group: EditorialGroup,
  slug: string
): Promise<Metadata> {
  const { content } = await getEditorial()
  const page = groupPages(content, group)[slug]
  if (!page) return {}
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      images: page.hero ? [page.hero.src] : [],
    },
  }
}

/** Page éditoriale complète (hero → sections → produits / partenaires / presse → CTA). */
export async function EditorialPageTemplate({
  group,
  slug,
  countryCode,
}: {
  group: EditorialGroup
  slug: string
  countryCode: string
}) {
  const { content } = await getEditorial()
  const page = groupPages(content, group)[slug]
  if (!page) notFound()
  const L = content.labels
  const ritualHandles = group === "rituals" ? ritualStepHandles(page) : []

  const jsonLd =
    group === "journal"
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: page.title,
          description: page.metaDescription,
          image: page.hero?.src,
          publisher: { "@type": "Organization", name: "Dr Burgener Switzerland" },
        }
      : null

  return (
    <article className="bg-ivory-paper" data-testid={`editorial-${group}-${slug}`}>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <nav aria-label="breadcrumb" className="content-container py-5">
        <ol className="t-label flex flex-wrap items-center gap-x-2">
          <li>
            <LocalizedClientLink href={GROUP_PATH[group]} className="hover:text-gold-deep">
              {group === "maison" ? L.maison : group === "rituals" ? L.rituals : L.journal}
            </LocalizedClientLink>
          </li>
          <li aria-hidden>/</li>
          <li className="text-ink-soft" aria-current="page">
            {page.navLabel || page.eyebrow}
          </li>
        </ol>
      </nav>
      <EditorialHero page={page} />
      <EditorialSections
        page={page}
        stepLabel={L.step}
        discoverLabel={L.discover}
        stepsCta={
          group === "rituals" && ritualHandles.length ? (
            <AddRitualToBag handles={ritualHandles} ritualSlug={slug} />
          ) : undefined
        }
      />
      <EditorialPartners
        partners={page.partners && (await withSpaSlugs(page.partners))}
        title={L.partnersByCountry}
        discoverLabel={L.discover}
      />
      <EditorialPress articles={page.articles} readLabel={L.readArticle} />
      <EditorialProducts
        handles={page.productHandles}
        countryCode={countryCode}
        title={L.shopTheRitual}
      />
      <EditorialCta page={page} />
      {group === "maison" && slug === "haute-couture" && <HauteCoutureRequest />}
      {group === "maison" && slug === "clinic" && <ClinicResources />}
      <EditorialSiblings content={content} group={group} current={slug} />
    </article>
  )
}

/** « À découvrir aussi » : les autres pages du même univers. */
function EditorialSiblings({
  content,
  group,
  current,
}: {
  content: EditorialContent
  group: EditorialGroup
  current: string
}) {
  const others = Object.entries(groupPages(content, group))
    .filter(([slug]) => slug !== current)
    .slice(0, 3)
  if (!others.length) return null
  return (
    <section className="content-container section border-t border-hairline">
      <EditorialCards group={group} entries={others} readMore={content.labels.readMore} />
    </section>
  )
}

function EditorialCards({
  group,
  entries,
  readMore,
}: {
  group: EditorialGroup
  entries: [string, EditorialPage][]
  readMore: string
}) {
  return (
    <RevealGroup className="grid gap-x-4 gap-y-14 small:grid-cols-2 medium:grid-cols-3">
      {entries.map(([slug, p]) => (
        <LocalizedClientLink
          key={slug}
          href={`${GROUP_PATH[group]}/${slug}`}
          className="group block"
          data-testid="editorial-card"
        >
          <div className="aspect-[4/5] overflow-hidden bg-ivory-deep">
            {p.hero && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.hero.src}
                alt={p.hero.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-900 ease-luxury group-hover:scale-[1.03]"
              />
            )}
          </div>
          <p className="t-eyebrow mt-6">{p.eyebrow}</p>
          <h2 className="t-item-title mt-2 transition-colors group-hover:text-gold-deep">
            {p.title}
          </h2>
          <p className="t-body mt-3 line-clamp-3">{p.intro}</p>
          <span className="t-link mt-5">{readMore}</span>
        </LocalizedClientLink>
      ))}
    </RevealGroup>
  )
}

export async function editorialIndexMetadata(group: EditorialGroup): Promise<Metadata> {
  const { content } = await getEditorial()
  const L = content.labels
  const title = group === "maison" ? L.maison : group === "rituals" ? L.rituals : L.journal
  const description =
    group === "maison" ? L.maisonIntro : group === "rituals" ? L.ritualsIntro : L.journalIntro
  return { title, description }
}

/** Index d'un univers (La Maison / Rituels / Journal). */
export async function EditorialIndexTemplate({ group }: { group: EditorialGroup }) {
  const { content } = await getEditorial()
  const L = content.labels
  const title = group === "maison" ? L.maison : group === "rituals" ? L.rituals : L.journal
  const intro =
    group === "maison" ? L.maisonIntro : group === "rituals" ? L.ritualsIntro : L.journalIntro
  const entries = Object.entries(groupPages(content, group))
  return (
    <div className="bg-ivory-paper" data-testid={`editorial-index-${group}`}>
      <header className="content-container page-header flex flex-col items-center text-center">
        <Reveal>
          <h1 className="t-page-title">{title}</h1>
          <p className="t-body mx-auto mt-6 max-w-[640px]">{intro}</p>
        </Reveal>
      </header>
      <section className="content-container pb-24">
        <EditorialCards group={group} entries={entries} readMore={L.readMore} />
      </section>
    </div>
  )
}
