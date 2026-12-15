"use client"

import type { Hit as HitType } from "instantsearch.js"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { typo } from "@lib/util/typography"

export type ProductHit = HitType<{
  title: string | null
  handle: string | null
  thumbnail: string | null
}>

type SearchHitProps = {
  hit: ProductHit
  onNavigate?: () => void
}

const SearchHit = ({ hit, onNavigate }: SearchHitProps) => {
  if (!hit.handle) {
    return null
  }

  return (
    <li>
      <LocalizedClientLink
        href={`/products/${hit.handle}`}
        onClick={onNavigate}
        className="group flex items-center gap-x-4 border-b border-hairline/50 px-6 py-4 transition-colors duration-200 hover:bg-ivory-deep"
        data-testid="search-hit-link"
      >
        <div className="w-14 shrink-0">
          <Thumbnail thumbnail={hit.thumbnail} size="square" alt="" />
        </div>
        <span className="t-product-name line-clamp-2 transition-colors duration-200 group-hover:text-gold-deep">
          {typo(hit.title)}
        </span>
      </LocalizedClientLink>
    </li>
  )
}

export default SearchHit
