import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import type { PressArticle, SpaPartner } from "@lib/content/editorial/types"
import ProductPreview from "@modules/products/components/product-preview"
import { Reveal } from "@modules/common/components/reveal"

/**
 * Sélection produits d'une page éditoriale (« Le rituel en boutique »).
 * Ordre = ordre éditorial des handles ; handles inconnus ignorés.
 */
export async function EditorialProducts({
  handles,
  countryCode,
  title,
}: {
  handles?: string[]
  countryCode: string
  title: string
}) {
  if (!handles?.length) return null
  const region = await getRegion(countryCode)
  if (!region) return null
  const unique = Array.from(new Set(handles))
  const { response } = await listProducts({
    countryCode,
    queryParams: { handle: unique, limit: unique.length } as any,
  }).catch(() => ({ response: { products: [], count: 0 } }))
  const byHandle = new Map(response.products.map((p) => [p.handle, p]))
  const products = unique
    .map((h) => byHandle.get(h))
    .filter(Boolean) as typeof response.products
  if (!products.length) return null

  return (
    <section
      className="content-container section border-t border-hairline"
      data-testid="editorial-products"
    >
      <Reveal className="text-center">
        <h2 className="t-section-title">{title}</h2>
      </Reveal>
      <ul className="mt-12 grid grid-cols-2 items-start gap-x-3 gap-y-12 small:grid-cols-3 small:gap-x-4 large:grid-cols-4">
        {products.map((p) => (
          <li key={p.id}>
            <ProductPreview product={p} region={region} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Partenaires spa regroupés par pays (ordre d'apparition). */
export function EditorialPartners({
  partners,
  title,
}: {
  partners?: SpaPartner[]
  title: string
}) {
  if (!partners?.length) return null
  const groups = new Map<string, SpaPartner[]>()
  partners.forEach((p) => {
    groups.set(p.country, [...(groups.get(p.country) ?? []), p])
  })
  return (
    <section className="content-container section border-t border-hairline" data-testid="editorial-partners">
      <Reveal className="text-center">
        <h2 className="t-section-title">{title}</h2>
      </Reveal>
      <div className="mx-auto mt-14 max-w-5xl space-y-16">
        {Array.from(groups.entries()).map(([country, list]) => (
          <div key={country}>
            <p className="t-eyebrow border-b border-hairline pb-4">{country}</p>
            <ul className="mt-8 grid gap-x-10 gap-y-10 small:grid-cols-2">
              {list.map((p) => (
                <li key={p.name} className="flex gap-5">
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image.src}
                      alt={p.image.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-28 w-24 shrink-0 object-cover small:h-32 small:w-28"
                    />
                  )}
                  <div>
                    <h3 className="t-item-title">{p.name}</h3>
                    <p className="t-label mt-1">{p.city}</p>
                    <p className="t-body mt-3">{p.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Revue de presse : grille sobre (publication, titre, date, extrait). */
export function EditorialPress({
  articles,
  readLabel,
}: {
  articles?: PressArticle[]
  readLabel: string
}) {
  if (!articles?.length) return null
  return (
    <section className="content-container section border-t border-hairline" data-testid="editorial-press">
      <ul className="grid gap-x-8 gap-y-14 small:grid-cols-2 medium:grid-cols-3">
        {articles.map((a) => (
          <li key={a.title}>
            <Reveal>
              {a.image && (
                <div className="aspect-[4/5] overflow-hidden bg-ivory-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={a.image.src}
                    alt={a.image.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <p className="t-eyebrow mt-6">{a.publication}</p>
              <h3 className="t-item-title mt-3">{a.title}</h3>
              <p className="t-label mt-2">{a.date}</p>
              <p className="t-body mt-4">{a.excerpt}</p>
              {a.url && (
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="t-link mt-5"
                >
                  {readLabel}
                </a>
              )}
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
