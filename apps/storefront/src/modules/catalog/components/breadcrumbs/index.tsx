import { getSiteOrigin } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type Crumb = { label: string; href?: string }

/**
 * Fil d'Ariane (LV) : discret, capitales espacées, dernier niveau non lié.
 * Émet aussi le JSON-LD BreadcrumbList (SEO).
 */
export default async function Breadcrumbs({
  items,
  countryCode,
  label,
}: {
  items: Crumb[]
  countryCode: string
  label: string
}) {
  const origin = await getSiteOrigin()
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${origin}/${countryCode}${c.href === "/" ? "" : c.href}` } : {}),
    })),
  }
  return (
    <nav aria-label={label} data-testid="breadcrumbs">
      <ol className="no-scrollbar -mx-6 flex items-center gap-x-2 overflow-x-auto whitespace-nowrap px-6 text-2xs font-medium uppercase tracking-caps text-ink-muted small:mx-0 small:flex-wrap small:gap-y-1 small:overflow-visible small:whitespace-normal small:px-0">
        {items.map((c, i) => {
          const last = i === items.length - 1
          return (
            <li key={`${c.label}-${i}`} className="flex shrink-0 items-center gap-x-2">
              {c.href && !last ? (
                <LocalizedClientLink
                  href={c.href}
                  className="inline-flex min-h-[32px] items-center transition-colors duration-200 hover:text-gold-deep"
                >
                  {c.label}
                </LocalizedClientLink>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-ink-soft" : undefined}>
                  {c.label}
                </span>
              )}
              {!last && (
                <span aria-hidden className="text-gold-soft">
                  /
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </nav>
  )
}
