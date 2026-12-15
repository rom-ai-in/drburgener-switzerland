import type { ReactNode } from "react"

import type {
  EditorialImage,
  EditorialPage,
  EditorialSection,
} from "@lib/content/editorial/types"
import { Reveal } from "@modules/common/components/reveal"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"

/**
 * Gabarit éditorial « Maison » — langage Louis Vuitton : image plein cadre,
 * titre serif centré, colonnes de lecture étroites (≤ 680 px), alternance
 * texte / image, beaucoup d'air. 100 % responsive (pile verticale mobile).
 */

function Img({
  image,
  className = "",
  eager = false,
}: {
  image: EditorialImage
  className?: string
  eager?: boolean
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      alt={image.alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={eager ? "high" : "auto"}
      className={`h-full w-full object-cover ${className}`}
    />
  )
}

export function EditorialHero({ page }: { page: EditorialPage }) {
  return (
    <header data-testid="editorial-hero">
      {page.hero && (
        <div className="relative h-[56vh] min-h-[340px] w-full overflow-hidden bg-ivory-deep small:h-[72vh] small:max-h-[820px]">
          <Img image={page.hero} eager />
        </div>
      )}
      <div className="content-container flex flex-col items-center pb-4 pt-12 text-center small:pt-20">
        <p className="t-eyebrow">{page.eyebrow}</p>
        <h1 className="t-page-title mt-4 max-w-4xl text-balance">
          {page.title}
        </h1>
        {page.intro && (
          <p className="t-body mt-6 max-w-[640px] text-pretty">
            {page.intro}
          </p>
        )}
      </div>
    </header>
  )
}

function Paragraphs({ items }: { items?: string[] }) {
  if (!items?.length) return null
  return (
    <div className="space-y-5">
      {items.map((p, i) => (
        <p key={i} className="t-body text-pretty">
          {p}
        </p>
      ))}
    </div>
  )
}

function List({ items }: { items?: string[] }) {
  if (!items?.length) return null
  return (
    <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
      {items.map((li, i) => (
        <li key={i} className="t-body py-3.5">
          {li}
        </li>
      ))}
    </ul>
  )
}

function SectionText({ s }: { s: EditorialSection }) {
  return (
    <>
      {s.eyebrow && <p className="t-eyebrow">{s.eyebrow}</p>}
      {s.heading && (
        <h2 className={`t-section-title text-balance ${s.eyebrow ? "mt-3" : ""}`}>
          {s.heading}
        </h2>
      )}
      <div className={s.heading || s.eyebrow ? "mt-6" : ""}>
        <Paragraphs items={s.paragraphs} />
        <List items={s.list} />
      </div>
    </>
  )
}

function Steps({
  s,
  stepLabel,
  discoverLabel,
  cta,
}: {
  s: EditorialSection
  stepLabel: string
  discoverLabel: string
  /** action sous les étapes (ex. « Ajouter le rituel complet au panier ») */
  cta?: ReactNode
}) {
  if (!s.steps?.length) return null
  return (
    <>
    <ol className="mt-10 grid gap-x-10 gap-y-12 small:grid-cols-2 medium:grid-cols-3">
      {s.steps.map((st, i) => (
        <li key={i} className="border-t border-hairline pt-6">
          <p className="font-display text-3xl font-light text-gold-deep">
            {String(i + 1).padStart(2, "0")}
          </p>
          <p className="t-label mt-3">
            {stepLabel} {i + 1}
          </p>
          <h3 className="t-item-title mt-2">{st.title}</h3>
          <p className="t-body mt-3">{st.body}</p>
          {st.productHandle && (
            <LocalizedClientLink
              href={`/products/${st.productHandle}`}
              className="t-link mt-5"
            >
              {discoverLabel}
            </LocalizedClientLink>
          )}
        </li>
      ))}
    </ol>
    {cta && (
      <div className="mt-12 border-t border-hairline pt-10 small:mt-16" data-testid="ritual-steps-cta">
        {cta}
      </div>
    )}
    </>
  )
}

export function EditorialSections({
  page,
  stepLabel,
  discoverLabel,
  stepsCta,
}: {
  page: EditorialPage
  stepLabel: string
  discoverLabel: string
  /** rendu sous la PREMIÈRE liste d'étapes de la page */
  stepsCta?: ReactNode
}) {
  const firstSteps = page.sections.findIndex((x) => x.steps?.length)
  return (
    <div data-testid="editorial-sections">
      {page.sections.map((s, i) => {
        const layout = s.image ? s.layout ?? (i % 2 ? "image-left" : "image-right") : "text"

        if (s.quote) {
          return (
            <section key={i} className="content-container section">
              <Reveal>
                <figure className="mx-auto max-w-3xl text-center">
                  <blockquote className="font-display text-2xl font-light italic leading-snug text-ink small:text-3xl">
                    {s.quote.text}
                  </blockquote>
                  {s.quote.author && (
                    <figcaption className="t-label mt-6">
                      {s.quote.author}
                    </figcaption>
                  )}
                </figure>
              </Reveal>
            </section>
          )
        }

        if (layout === "full-image" && s.image) {
          return (
            <section key={i} className="section">
              <Reveal variant="fade">
                <div className="aspect-[4/3] w-full overflow-hidden bg-ivory-deep small:aspect-[21/9]">
                  <Img image={s.image} />
                </div>
              </Reveal>
              {(s.heading || s.paragraphs?.length || s.steps?.length) && (
                <div className="content-container">
                  <Reveal className="mx-auto max-w-[680px] pt-12 text-center small:pt-16">
                    <SectionText s={s} />
                  </Reveal>
                  <Steps
                s={s}
                stepLabel={stepLabel}
                discoverLabel={discoverLabel}
                cta={i === firstSteps ? stepsCta : undefined}
              />
                </div>
              )}
            </section>
          )
        }

        if ((layout === "image-left" || layout === "image-right") && s.image) {
          return (
            <section key={i} className="content-container section">
              <div className="grid items-center gap-10 small:grid-cols-2 small:gap-16 large:gap-24">
                <Reveal
                  variant="fade"
                  className={`aspect-[4/5] w-full overflow-hidden bg-ivory-deep ${
                    layout === "image-right" ? "small:order-2" : ""
                  }`}
                >
                  <Img image={s.image} />
                </Reveal>
                <Reveal className="max-w-[560px]">
                  <SectionText s={s} />
                </Reveal>
              </div>
              <Steps
                s={s}
                stepLabel={stepLabel}
                discoverLabel={discoverLabel}
                cta={i === firstSteps ? stepsCta : undefined}
              />
            </section>
          )
        }

        return (
          <section key={i} className="content-container section">
            <Reveal className="mx-auto max-w-[680px] text-center">
              <SectionText s={s} />
            </Reveal>
            <Steps
                s={s}
                stepLabel={stepLabel}
                discoverLabel={discoverLabel}
                cta={i === firstSteps ? stepsCta : undefined}
              />
          </section>
        )
      })}
    </div>
  )
}

export function EditorialCta({ page }: { page: EditorialPage }) {
  if (!page.cta) return null
  return (
    <div className="content-container flex justify-center pb-20 small:pb-28">
      <LocalizedClientLink
        href={page.cta.href}
        className={buttonVariants({ variant: "secondary", size: "large" })}
        data-testid="editorial-cta"
      >
        {page.cta.label}
      </LocalizedClientLink>
    </div>
  )
}
