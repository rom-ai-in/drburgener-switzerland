"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import type { InstantSearchHit } from "@lib/search/types"
import { typo } from "@lib/util/typography"

type SearchHitProps = {
  hit: InstantSearchHit
  index: number
  onNavigate?: () => void
}

/** Carte résultat de l'overlay : vignette carrée, nom en capitales fines, prix. */
const SearchHit = ({ hit, index, onNavigate }: SearchHitProps) => (
  <li
    className="animate-page-in"
    style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
  >
    <LocalizedClientLink
      href={`/products/${hit.handle}`}
      onClick={onNavigate}
      className="group block outline-none"
      data-testid="search-hit-link"
    >
      <div className="transition-opacity duration-300 group-hover:opacity-90 group-focus-visible:ring-1 group-focus-visible:ring-gold-soft">
        <Thumbnail thumbnail={hit.thumbnail} size="square" alt="" />
      </div>
      <p className="t-product-name mt-3 line-clamp-2 transition-colors duration-200 group-hover:text-gold-deep">
        {typo(hit.title)}
      </p>
      {hit.price && (
        <p className="mt-1 flex items-baseline gap-x-2">
          {hit.originalPrice && (
            <span className="text-meta text-ink-muted line-through">{hit.originalPrice}</span>
          )}
          <span className={hit.originalPrice ? "t-price !text-gold-deep" : "t-price"}>
            {hit.price}
          </span>
        </p>
      )}
    </LocalizedClientLink>
  </li>
)

export default SearchHit
