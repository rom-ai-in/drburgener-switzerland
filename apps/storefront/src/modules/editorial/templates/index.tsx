import { notFound } from "next/navigation"
import type { Metadata } from "next"

import { getEditorial } from "@lib/content/editorial"
import type {
  EditorialContent,
  EditorialPage,
} from "@lib/content/editorial/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"
import {
  EditorialCta,
  EditorialHero,
  EditorialSections,
} from "@modules/editorial/components/editorial-blocks"
import {
  EditorialPartners,
  EditorialPress,
  EditorialProducts,
} from "@modules/editorial/components/editorial-extras"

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
      <EditorialSections page={page} stepLabel={L.step} discoverLabel={L.discover} />
      <EditorialPartners partners={page.partners} title={L.partnersByCountry} />
      <EditorialPress articles={page.articles} readLabel={L.readArticle} />
      <EditorialProducts
        handles={page.productHandles}
        countryCode={countryCode}
        title={L.shopTheRitual}
      />
      <EditorialCta page={page} />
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
