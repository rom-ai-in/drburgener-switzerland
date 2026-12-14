"use client"

import type { SearchClient } from "instantsearch.js"
import { Configure, InstantSearch } from "react-instantsearch"

import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import { useT } from "@lib/i18n"
import StoreHits from "@modules/store/components/store-hits"
import { StoreToolbar } from "@modules/store/components/store-refinements/toolbar"
import StoreSearchBox from "@modules/store/components/store-search-box"
import { Reveal } from "@modules/common/components/reveal"

const PRODUCT_LIMIT = 24

/**
 * Page boutique — stratégie « plein écran » à la Louis Vuitton :
 * - la grille produits occupe TOUTE la largeur (plus de sidebar desktop) ;
 * - les filtres vivent dans un drawer droit qui s'ouvre sur la moitié de
 *   la page (voir StoreToolbar → FiltersDrawer, panneau toujours monté
 *   avec slide CSS + inert — les sélections survivent à la fermeture) ;
 * - le tri reste visible dans la toolbar (desktop) et dans le drawer (mobile).
 */
const StoreTemplate = ({ currencyCode }: { currencyCode: string }) => {
  const t = useT()

  return (
    <div className="bg-ivory-paper" data-testid="category-container">
      {/* ── En-tête éditorial ── */}
      <section className="border-b border-hairline bg-ivory-deep/40">
        <Reveal className="content-container flex flex-col items-center px-6 py-14 text-center small:py-20">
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
        </Reveal>
      </section>

      {/* ── Grille plein écran + toolbar (possède le drawer de filtres) ── */}
      <div className="content-container py-10 small:py-14">
        <InstantSearch
          indexName={PRODUCT_INDEX_NAME}
          searchClient={searchClient as unknown as SearchClient}
          routing
          future={{ preserveSharedStateOnUnmount: true }}
        >
          <Configure hitsPerPage={PRODUCT_LIMIT} />

          <div className="w-full min-w-0">
            <StoreToolbar currencyCode={currencyCode} />
            <StoreSearchBox />
            <StoreHits hitsPerPage={PRODUCT_LIMIT} currencyCode={currencyCode} />
          </div>
        </InstantSearch>
      </div>
    </div>
  )
}

export default StoreTemplate
