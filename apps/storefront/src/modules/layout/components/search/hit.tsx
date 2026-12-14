"use client"

import Image from "next/image"
import type { Hit as HitType } from "instantsearch.js"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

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
        <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-ivory-deep">
          {hit.thumbnail ? (
            <Image
              src={hit.thumbnail}
              alt=""
              fill
              sizes="56px"
              className="object-contain object-center p-1"
              draggable={false}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-ink-muted">
              <PlaceholderImage size={20} />
            </div>
          )}
        </div>
        <span className="line-clamp-2 text-[0.85rem] text-ink transition-colors duration-200 group-hover:text-gold-deep">
          {hit.title}
        </span>
      </LocalizedClientLink>
    </li>
  )
}

export default SearchHit
