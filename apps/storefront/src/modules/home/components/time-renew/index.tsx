import { HttpTypes } from "@medusajs/types"

import { listProducts } from "@lib/data/products"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"
import ProductPreview from "@modules/products/components/product-preview"

import ExpandableText from "./expandable-text"

// Push « La longévité cutanée au quotidien avec TIME RENEW » du site actuel :
// les 3 produits de la ligne, leur type et leur description (traduite).
const LINE = [
  { handle: "time-renew-astaxanthin-30-ml", typeKey: "home.tr.serum" },
  { handle: "time-renew-matrix-50-ml", typeKey: "home.tr.cream" },
  { handle: "skin-time", typeKey: "home.tr.supplement" },
]

export default async function TimeRenewPush({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const t = await getServerT()
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: { handle: LINE.map((l) => l.handle), limit: 3 } as any,
  })
  const items = LINE.map((l) => ({
    ...l,
    product: products.find((p) => p.handle === l.handle),
  })).filter((i): i is typeof i & { product: HttpTypes.StoreProduct } => !!i.product)
  if (!items.length) return null

  return (
    <section className="section bg-ivory-deep" data-testid="time-renew">
      <div className="content-container">
        <Reveal className="mb-11 flex flex-col items-start gap-5 small:flex-row small:items-end small:justify-between small:gap-6">
          <div>
            <p className="t-eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
              Time Renew
            </p>
            <h2 className="t-section-title max-w-2xl">{t("home.tr.title")}</h2>
          </div>
          <LocalizedClientLink href="/categories/time-renew" className="t-link shrink-0">
            {t("home.tr.cta")}
          </LocalizedClientLink>
        </Reveal>
        <RevealGroup
          as="ul"
          className="grid grid-cols-1 items-start gap-y-14 xsmall:grid-cols-2 xsmall:gap-x-4 small:grid-cols-3 small:gap-x-6"
        >
          {items.map(({ product, typeKey }) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} />
              <p className="t-label mt-3">{t(typeKey)}</p>
              {product.description && (
                <ExpandableText
                  text={product.description}
                  more={t("home.tr.more")}
                  less={t("home.tr.less")}
                />
              )}
            </li>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
