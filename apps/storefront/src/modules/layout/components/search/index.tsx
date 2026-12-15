"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import type { SearchClient } from "instantsearch.js"
import {
  Configure,
  InstantSearch,
  useHits,
  useInstantSearch,
  useSearchBox,
} from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import SearchDrawer from "./drawer"
import SearchHit, { ProductHit } from "./hit"

const HITS_PER_PAGE = 12
const DEBOUNCE_MS = 250

const SearchPanel = ({ onNavigate }: { onNavigate: () => void }) => {
  const t = useT()
  const timer = useRef<number | undefined>(undefined)

  const queryHook = useCallback(
    (nextQuery: string, search: (value: string) => void) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => search(nextQuery), DEBOUNCE_MS)
    },
    []
  )

  const { query, refine } = useSearchBox({ queryHook })
  const { items } = useHits<ProductHit>()
  const { status, error } = useInstantSearch()
  const { isSettled } = useSearchSettled()

  const [inputValue, setInputValue] = useState(query)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const hasInput = Boolean(inputValue.trim())
  const isPending = inputValue.trim() !== query.trim()
  const hasResults = Boolean(query.trim()) && items.length > 0

  return (
    <>
      <div className="flex items-center gap-x-3 border-b border-hairline px-6">
        <MagnifyingGlass className="shrink-0 text-ink-muted" />
        <input
          type="search"
          value={inputValue}
          onChange={(event) => {
            setInputValue(event.target.value)
            refine(event.target.value)
          }}
          placeholder={t("search.placeholder")}
          aria-label={t("search.button")}
          autoFocus
          className="w-full bg-transparent py-5 text-sm text-ink outline-none placeholder:text-ink-muted"
          data-testid="search-input"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {!hasInput ? (
          <p
            className="px-6 py-8 text-center text-meta text-ink-muted"
            data-testid="search-empty"
          >
            Start typing to search for products.
          </p>
        ) : status === "error" ? (
          <p
            className="px-6 py-8 text-center text-meta text-ink"
            data-testid="search-error"
          >
            Couldn&apos;t search products
            {error?.message ? `: ${error.message}` : ""}
          </p>
        ) : !isSettled ? (
          <p
            className="px-6 py-8 text-center text-meta text-ink-muted"
            data-testid="search-loading"
          >
            Searching&hellip;
          </p>
        ) : hasResults ? (
          <ul className="py-1" data-testid="search-results">
            {items.map((hit) => (
              <SearchHit key={hit.objectID} hit={hit} onNavigate={onNavigate} />
            ))}
          </ul>
        ) : isPending || !query.trim() ? (
          <p
            className="px-6 py-8 text-center text-meta text-ink-muted"
            data-testid="search-loading"
          >
            Searching&hellip;
          </p>
        ) : (
          <p
            className="px-6 py-8 text-center text-meta text-ink-muted"
            data-testid="search-no-results"
          >
            No products found for &quot;{query}&quot;
          </p>
        )}
      </div>
    </>
  )
}

const Search = () => {
  const t = useT()
  const { state: isOpen, open, close } = useToggleState()
  const { countryCode } = useParams<{ countryCode: string }>()

  return (
    <>
      {/* A real link so search works without JavaScript; with JS it opens the drawer instead. */}
      <Link
        href={`/${countryCode}/search`}
        onClick={(event) => {
          event.preventDefault()
          open()
        }}
        aria-label={t("search.button")}
        className="flex h-11 w-11 items-center justify-center text-ink-soft transition-colors duration-200 hover:text-gold-deep small:h-auto small:w-auto"
        data-testid="nav-search-button"
      >
        <MagnifyingGlass />
      </Link>

      <SearchDrawer isOpen={isOpen} close={close}>
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient as unknown as SearchClient}
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={HITS_PER_PAGE} />
          <SearchPanel onNavigate={close} />
        </InstantSearch>
      </SearchDrawer>
    </>
  )
}

export default Search
