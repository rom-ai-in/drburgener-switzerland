import { HttpTypes } from "@medusajs/types"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { typo } from "@lib/util/typography"
import DotLine from "@modules/common/components/dot-line"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

// Marqueurs de confiance — icônes thin-stroke or, façon maison de luxe.
const TRUST_MARKERS = [
  { key: "pdp.trust.swiss", icon: "shield" },
  { key: "pdp.trust.delivery", icon: "delivery" },
  { key: "pdp.trust.samples", icon: "gift" },
] as const

function TrustIcon({ name }: { name: (typeof TRUST_MARKERS)[number]["icon"] }) {
  const common = {
    className: "mt-0.5 h-4 w-4 shrink-0 text-gold-deep",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.2,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  }
  if (name === "shield") {
    // Écu suisse + croix.
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 2.8v5.4c0 4.4-2.9 8-7 9.8-4.1-1.8-7-5.4-7-9.8V5.8L12 3z" />
        <path strokeLinecap="round" d="M12 8.2v5.6M9.2 11h5.6" />
      </svg>
    )
  }
  if (name === "delivery") {
    // camion de livraison.
    return (
      <svg {...common}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5h10.5v9H3zM13.5 10.5H17l3 3v3h-6.5" />
        <circle cx="7" cy="17.5" r="1.6" />
        <circle cx="16.5" cy="17.5" r="1.6" />
      </svg>
    )
  }
  // gift — coffret rubané.
  return (
    <svg {...common}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 8.5h15v4h-15zM6 12.5v7h12v-7M12 8.5v11" />
      <path strokeLinecap="round" d="M12 8.5c-2.5 0-4-.9-4-2.2 0-1 .8-1.8 1.8-1.8 1.4 0 2.2 1.6 2.2 4 0-2.4.8-4 2.2-4 1 0 1.8.8 1.8 1.8 0 1.3-1.5 2.2-4 2.2z" />
    </svg>
  )
}

const ProductInfo = async ({ product }: ProductInfoProps) => {
  const t = await getServerT()

  return (
    <div id="product-info" className="flex flex-col gap-y-6">
      {product.collection && (
        <LocalizedClientLink
          href={`/collections/${product.collection.handle}`}
          className="t-eyebrow group flex items-center gap-3 transition-colors hover:text-ink"
        >
          <span
            className="h-px w-8 bg-gold-soft transition-all group-hover:w-12"
            aria-hidden="true"
          />
          {product.collection.title}
        </LocalizedClientLink>
      )}

      <h1
        className="font-display text-4xl font-light leading-[1.08] text-ink [text-wrap:balance] small:text-display-lg"
        data-testid="product-title"
      >
        {typo(product.title)}
      </h1>

      <p
        className="t-label"
        data-testid="product-swiss-line"
      >
        <DotLine text={t("pdp.swissLine")} />
      </p>

      <div className="h-px w-full bg-hairline" aria-hidden="true" />

      <p
        className="whitespace-pre-line text-body leading-7 text-ink-soft"
        data-testid="product-description"
      >
        {product.description}
      </p>

      <ul
        className="flex flex-col gap-y-3.5 border-t border-hairline pt-6 text-meta leading-5 text-ink-soft"
        data-testid="product-trust-markers"
      >
        {TRUST_MARKERS.map((marker) => (
          <li key={marker.key} className="flex items-start gap-3">
            <TrustIcon name={marker.icon} />
            {t(marker.key)}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ProductInfo
