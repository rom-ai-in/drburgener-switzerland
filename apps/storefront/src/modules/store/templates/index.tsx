"use client"

import { XMarkMini } from "@medusajs/icons"
import type { SearchClient } from "instantsearch.js"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { Configure, InstantSearch } from "react-instantsearch"

import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"
import StoreHits from "@modules/store/components/store-hits"
import StoreRefinements from "@modules/store/components/store-refinements"
import {
  SortButtons,
  StoreToolbar,
} from "@modules/store/components/store-refinements/toolbar"
import StoreSearchBox from "@modules/store/components/store-search-box"

const PRODUCT_LIMIT = 12

const StoreTemplate = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()
  const [filtersOpen, setFiltersOpen] = useState(false)

  // Le drawer de filtres est portalé vers document.body : le header
  // (backdrop-filter) crée un containing block qui rognerait un `fixed`.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Échap ferme + verrouille le scroll du body quand l'overlay est ouvert.
  useEffect(() => {
    if (!filtersOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltersOpen(false)
    }
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [filtersOpen])

  return (
    <div className="bg-ivory-paper" data-testid="category-container">
      {/* ── En-tête éditorial ── */}
      <section className="border-b border-hairline bg-ivory-deep/40">
        <div className="content-container flex flex-col items-center px-6 py-14 text-center small:py-20">
          <p className="text-[0.58rem] font-semibold uppercase tracking-[0.34em] text-gold-deep">
            {t("store.eyebrow")}
          </p>
          <h1
            className="mt-5 font-display text-[2.4rem] font-light leading-[1.05] text-ink small:text-[3.4rem]"
            data-testid="store-page-title"
          >
            {t("store.title")}
          </h1>
          <p className="mt-5 max-w-[58ch] text-[0.85rem] leading-relaxed text-ink-soft">
            {t("store.copy")}
          </p>
          <span aria-hidden className="mt-9 h-px w-16 bg-gold-soft" />
        </div>
      </section>

      <div className="content-container py-10 small:py-14">
        <div className="flex flex-col small:flex-row small:items-start">
          <InstantSearch
            indexName={PRODUCT_INDEX_NAME}
            searchClient={searchClient as unknown as SearchClient}
            routing
            future={{ preserveSharedStateOnUnmount: true }}
          >
            <Configure hitsPerPage={PRODUCT_LIMIT} />

            {/* Sidebar desktop — filtres raffinés, STICKY sous le header */}
            <aside className="sticky top-[120px] hidden max-h-[calc(100vh-140px)] small:block small:w-[240px] small:shrink-0 small:overflow-y-auto small:pr-10 no-scrollbar">
              <StoreRefinements currencyCode={currencyCode} />
            </aside>

            <div className="w-full min-w-0">
              <StoreToolbar
                currencyCode={currencyCode}
                onOpenFilters={() => setFiltersOpen(true)}
              />
              <StoreSearchBox />
              <StoreHits hitsPerPage={PRODUCT_LIMIT} currencyCode={currencyCode} />
            </div>

            {/* Overlay filtres mobile — plein écran, portal body */}
            {mounted &&
              createPortal(
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={t("store.filterAndSort")}
                  className={clx(
                    "fixed inset-0 z-[60] flex flex-col bg-ivory-paper transition-all duration-300 ease-luxury",
                    filtersOpen
                      ? "visible translate-y-0 opacity-100"
                      : "invisible -translate-y-6 opacity-0"
                  )}
                >
                  <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
                    <span className="font-display text-base font-medium uppercase tracking-[0.28em] text-ink">
                      {t("store.filterAndSort")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiltersOpen(false)}
                      aria-label={t("common.close")}
                      className="flex h-11 w-11 items-center justify-center text-ink-soft transition-colors hover:text-gold-deep"
                    >
                      <XMarkMini />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto px-6 pb-10">
                    <div className="border-b border-hairline py-6">
                      <SortButtons currencyCode={currencyCode} />
                    </div>
                    <StoreRefinements currencyCode={currencyCode} />
                  </div>
                  <div className="border-t border-hairline px-6 py-4">
                    <button
                      type="button"
                      onClick={() => setFiltersOpen(false)}
                      className="flex h-12 w-full items-center justify-center bg-noir text-[0.68rem] font-medium uppercase tracking-[0.24em] text-champagne transition-colors duration-200 hover:bg-gold-deep"
                    >
                      {t("store.viewResults")}
                    </button>
                  </div>
                </div>,
                document.body
              )}
          </InstantSearch>
        </div>
      </div>
    </div>
  )
}

export default StoreTemplate
