"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { useInstantSearch } from "@lib/hooks/use-instant-search"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n"
import { catName } from "@lib/i18n/core"
import {
  clearRecentSearches,
  readRecentSearches,
  recordRecentSearch,
} from "@lib/util/recent-searches"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import SearchDrawer from "./drawer"
import SearchHit from "./hit"

/**
 * Recherche globale du header (modèle LV) :
 *  - à l'ouverture : recherches récentes + populaires, sélection de la Maison ;
 *  - à la frappe : produits en direct (moteur sémantique Meilisearch via
 *    /api/search) + catégories correspondantes ;
 *  - Entrée : page de résultats complète /search?q=….
 */
const SearchPanel = ({
  isOpen,
  close,
  countryCode,
  inputRef,
}: {
  isOpen: boolean
  close: () => void
  countryCode: string
  inputRef: React.RefObject<HTMLInputElement | null>
}) => {
  const t = useT()
  const router = useRouter()
  const [value, setValue] = useState("")
  const [recent, setRecent] = useState<string[]>([])
  const resultsRef = useRef<HTMLDivElement>(null)

  const { data, loading, error, query } = useInstantSearch(value, countryCode, isOpen)

  useEffect(() => {
    if (isOpen) setRecent(readRecentSearches())
  }, [isOpen])

  const popular = t("search.popular").split("|").filter(Boolean)
  const searchUrl = (q: string) => `/${countryCode}/search?q=${encodeURIComponent(q)}`

  const submit = (q: string) => {
    const term = q.replace(/\s+/g, " ").trim()
    if (!term) return
    recordRecentSearch(term)
    const url = searchUrl(term)
    // même URL (relance depuis la page de résultats) : pas de filet bloqué
    if (`${window.location.pathname}${window.location.search}` !== new URL(url, window.location.href).pathname + new URL(url, window.location.href).search) {
      window.dispatchEvent(new Event("drb:navigate"))
    }
    router.push(url)
    close()
  }

  // Résultats de la frappe courante uniquement (jamais ceux d'une autre requête
  // affichés sous un intitulé qui ne leur correspond pas).
  const showing = data && data.query.toLowerCase() === query.toLowerCase() ? data : null
  const hasQuery = Boolean(query)
  const hits = showing?.hits ?? []
  const noResults = hasQuery && showing && hits.length === 0

  const termButton = (term: string, testId: string) => (
    <li key={term}>
      <button
        type="button"
        onClick={() => {
          setValue(term)
          inputRef.current?.focus()
        }}
        className="group flex min-h-[36px] w-full items-center gap-x-3 text-start text-body text-ink-soft transition-colors duration-200 hover:text-gold-deep"
        data-testid={testId}
      >
        <MagnifyingGlass className="h-4 w-4 shrink-0 text-ink-muted transition-colors duration-200 group-hover:text-gold-deep" />
        <span className="truncate">{term}</span>
      </button>
    </li>
  )

  return (
    <div className="pb-10 small:pb-14">
      {/* Champ de saisie éditorial */}
      <form
        role="search"
        action={`/${countryCode}/search`}
        method="get"
        onSubmit={(event) => {
          event.preventDefault()
          submit(value)
        }}
        className="relative"
      >
        <label htmlFor="global-search" className="sr-only">
          {t("search.button")}
        </label>
        <div className="flex items-center gap-x-4 border-b border-ink pb-3 transition-colors duration-300 focus-within:border-gold-deep small:gap-x-6 small:pb-4">
          <MagnifyingGlass className="h-6 w-6 shrink-0 text-ink-soft" />
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            name="q"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                const first = resultsRef.current?.querySelector<HTMLElement>("a, button")
                if (first) {
                  event.preventDefault()
                  first.focus()
                }
              }
            }}
            placeholder={t("search.overlayPlaceholder")}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="w-full min-w-0 bg-transparent font-display text-2xl font-light text-ink outline-none placeholder:text-ink-muted small:text-display-sm [&::-webkit-search-cancel-button]:hidden"
            data-testid="search-input"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue("")
                inputRef.current?.focus()
              }}
              className="t-action shrink-0"
              data-testid="search-clear"
            >
              {t("search.clear")}
            </button>
          )}
        </div>
        {/* Filet de progression or sous le champ */}
        <span
          aria-hidden
          className={clx(
            "pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left bg-gold-deep transition-[transform,opacity] duration-700 ease-luxury rtl:origin-right",
            loading && hasQuery ? "scale-x-75 opacity-100" : "scale-x-0 opacity-0"
          )}
        />
      </form>

      <p className="sr-only" aria-live="polite">
        {hasQuery && showing ? t("search.results", { count: showing.total }) : ""}
      </p>

      <div
        ref={resultsRef}
        className="grid gap-y-10 pt-8 small:grid-cols-12 small:gap-x-12 small:pt-12"
      >
        {/* Colonne gauche : termes / catégories */}
        <aside className="order-2 small:order-1 small:col-span-3">
          {!hasQuery ? (
            <div className="space-y-8">
              {recent.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="t-label">{t("search.recentTitle")}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentSearches()
                        setRecent([])
                      }}
                      className="t-action"
                    >
                      {t("search.clearRecent")}
                    </button>
                  </div>
                  <ul>{recent.map((term) => termButton(term, "search-recent"))}</ul>
                </section>
              )}
              <section>
                <h3 className="t-label mb-3">{t("search.popularTitle")}</h3>
                <ul>{popular.map((term) => termButton(term, "search-popular"))}</ul>
              </section>
            </div>
          ) : showing && showing.categories.length > 0 ? (
            <section>
              <h3 className="t-label mb-3">{t("search.suggestions")}</h3>
              <ul>
                {showing.categories.map((category) => (
                  <li key={category.handle}>
                    <LocalizedClientLink
                      href={`/categories/${category.handle}`}
                      onClick={() => recordRecentSearch(query)}
                      className="flex min-h-[36px] items-baseline justify-between gap-x-4 text-body text-ink-soft transition-colors duration-200 hover:text-gold-deep"
                      data-testid="search-category"
                    >
                      <span className="truncate">
                        {catName(t, { handle: category.handle, name: category.handle })}
                      </span>
                      <span className="t-meta shrink-0">{category.count}</span>
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>

        {/* Colonne droite : produits */}
        <section className="order-1 small:order-2 small:col-span-9">
          {error && !showing ? (
            <p className="t-body" data-testid="search-error">
              {t("common.errorTitle")}. {t("common.tryAgain")}
            </p>
          ) : noResults ? (
            <div data-testid="search-no-results">
              <p className="t-block-title">{t("search.noResults", { query })}</p>
              <p className="t-body mt-3">{t("search.noResultsHint")}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {popular.slice(0, 4).map((term) => (
                  <li key={term}>
                    <button
                      type="button"
                      onClick={() => setValue(term)}
                      className="min-h-[36px] border border-hairline px-4 text-meta text-ink-soft transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
                    >
                      {term}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-baseline justify-between gap-x-6">
                <h3 className="t-label">
                  {hasQuery
                    ? showing
                      ? t("search.results", { count: showing.total })
                      : t("search.searching")
                    : t("search.featured")}
                </h3>
                {hasQuery && showing && showing.total > 0 && (
                  <Link
                    href={searchUrl(query)}
                    onClick={(event) => {
                      event.preventDefault()
                      submit(query)
                    }}
                    className="t-link shrink-0"
                    data-testid="search-view-all"
                  >
                    {t("search.viewAll")}
                  </Link>
                )}
              </div>
              <ul
                key={showing?.query ?? data?.query ?? "featured"}
                className={clx(
                  "grid grid-cols-2 gap-x-3 gap-y-8 transition-opacity duration-300 xsmall:grid-cols-4 small:gap-x-6",
                  loading && hasQuery && "opacity-60"
                )}
                data-testid="search-results"
              >
                {(showing ?? data)?.hits.map((hit, index) => (
                  <SearchHit
                    key={hit.id}
                    hit={hit}
                    index={index}
                    onNavigate={() => {
                      if (query) recordRecentSearch(query)
                      close()
                    }}
                  />
                ))}
              </ul>
              {hasQuery && showing && showing.total > hits.length && (
                <div className="mt-10 flex justify-center">
                  <Link
                    href={searchUrl(query)}
                    onClick={(event) => {
                      event.preventDefault()
                      submit(query)
                    }}
                    className="t-link"
                  >
                    {t("search.viewAllCount", { count: showing.total })}
                  </Link>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}

const Search = () => {
  const t = useT()
  const { state: isOpen, open, close } = useToggleState()
  const { countryCode } = useParams<{ countryCode: string }>()
  const inputRef = useRef<HTMLInputElement>(null)

  // Raccourci clavier « / » (hors champ de saisie) — usage courant des sites.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return
      event.preventDefault()
      open()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <>
      {/* Vrai lien : la recherche fonctionne sans JavaScript ; avec JS, le calque s'ouvre. */}
      <Link
        href={`/${countryCode}/search`}
        onClick={(event) => {
          event.preventDefault()
          open()
        }}
        aria-label={t("search.button")}
        aria-haspopup="dialog"
        data-no-progress
        aria-expanded={isOpen}
        className="flex h-11 w-11 items-center justify-center text-ink-soft transition-colors duration-200 hover:text-gold-deep small:h-auto small:w-auto"
        data-testid="nav-search-button"
      >
        <MagnifyingGlass />
      </Link>

      <SearchDrawer isOpen={isOpen} close={close} inputRef={inputRef}>
        <SearchPanel
          isOpen={isOpen}
          close={close}
          countryCode={countryCode}
          inputRef={inputRef}
        />
      </SearchDrawer>
    </>
  )
}

export default Search
