import { listProducts } from "@lib/data/products"
import SpaFinder from "./spa-finder"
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
  discoverLabel,
}: {
  partners?: SpaPartner[]
  title: string
  /** libellé du lien vers la page du spa (cartes avec `slug`) */
  discoverLabel?: string
}) {
  if (!partners?.length) return null
  return (
    <section className="content-container section border-t border-hairline" data-testid="editorial-partners">
      <Reveal className="text-center">
        <h2 className="t-section-title">{title}</h2>
      </Reveal>
      <SpaFinder partners={partners} discoverLabel={discoverLabel} />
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
