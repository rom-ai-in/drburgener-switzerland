"use client"

import { XMarkMini } from "@medusajs/icons"
import clsx from "clsx"
import { useEffect, useRef } from "react"
import { useClearRefinements, useStats } from "react-instantsearch"

import { useT } from "@lib/i18n"
import StoreRefinements from "@modules/store/components/store-refinements"
import { SortButtons } from "./sort-buttons"

/**
 * Drawer de filtres — modèle Louis Vuitton :
 * - plein écran sur mobile, MOITIÉ DE PAGE sur desktop (50vw, 480→720 px) ;
 * - voile noir 40 % + blur, clic / Échap / bouton ×  = fermeture ;
 * - panneau TOUJOURS MONTÉ (slide piloté en CSS, `inert` quand fermé) :
 *   les widgets de facettes ne se démontent jamais, donc les sélections
 *   SURVIVENT à la fermeture du drawer (comportement LV). La version
 *   headlessui démontait ses enfants à la fermeture, ce qui efface les
 *   refinements InstantSearch (même avec preserveSharedStateOnUnmount).
 */
const FiltersDrawer = ({
  currencyCode,
  open,
  onClose,
}: {
  currencyCode: string
  open: boolean
  onClose: () => void
}) => {
  const t = useT()
  const stats = useStats()
  const nbHits =
    typeof stats?.nbHits === "number" ? (stats.nbHits as number) : null
  const { canRefine, refine: clearAll } = useClearRefinements()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Verrouille le scroll du body, gère Échap et place le focus
  // sur le bouton de fermeture pendant l'ouverture.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    closeButtonRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])

  return (
    <div className="relative z-[90]" aria-hidden={!open} inert={!open || undefined}>
      {/* voile */}
      <div
        aria-hidden
        onClick={onClose}
        data-testid="filters-scrim"
        className={clsx(
          "fixed inset-0 bg-noir/40 backdrop-blur-[2px] transition-opacity ease-luxury",
          open
            ? "opacity-100 duration-300"
            : "pointer-events-none opacity-0 duration-250",
        )}
      />

      {/* panneau */}
      <div
        className={clsx(
          "fixed inset-0 overflow-hidden",
          !open && "pointer-events-none",
        )}
      >
        <div className="absolute inset-y-0 right-0 flex max-w-full">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t("store.refineTitle")}
            data-testid="filters-drawer"
            className={clsx(
              "flex h-full w-full flex-col bg-ivory-paper shadow-[-24px_0_64px_-32px_rgba(20,17,12,0.16)] transition-transform ease-luxury small:w-[50vw] small:min-w-[480px] small:max-w-[720px]",
              open
                ? "translate-x-0 duration-400"
                : "translate-x-full duration-300",
            )}
          >
            {/* en-tête éditorial */}
            <div className="flex items-start justify-between border-b border-hairline px-8 py-7 small:px-12">
              <div>
                <p className="text-[0.58rem] font-semibold uppercase tracking-[0.34em] text-gold-deep">
                  {t("store.eyebrow")}
                </p>
                <h2 className="mt-2 font-display text-[1.45rem] font-light leading-tight text-ink">
                  {t("store.refineTitle")}
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={t("common.close")}
                data-testid="close-filters-button"
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-hairline text-ink-soft transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
              >
                <XMarkMini />
              </button>
            </div>

            {/* corps — tri (mobile) puis filtres */}
            <div className="flex-1 overflow-y-auto px-8 pb-12 no-scrollbar small:px-12">
              <div className="border-b border-hairline py-6 small:hidden">
                <span className="mb-4 block text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
                  {t("store.sortBy")}
                </span>
                <SortButtons currencyCode={currencyCode} />
              </div>
              <StoreRefinements currencyCode={currencyCode} />
            </div>

            {/* pied — actions */}
            <div className="flex items-center gap-3 border-t border-hairline px-8 py-5 small:px-12">
              {canRefine && (
                <button
                  type="button"
                  onClick={clearAll}
                  data-testid="clear-all-button"
                  className="h-12 shrink-0 border border-hairline px-5 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink-soft transition-colors duration-200 hover:border-gold-deep hover:text-gold-deep"
                >
                  {t("common.clearAll")}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                data-testid="apply-filters-button"
                className="flex h-12 flex-1 items-center justify-center bg-noir text-[0.68rem] font-medium uppercase tracking-[0.24em] text-champagne transition-colors duration-200 hover:bg-gold-deep"
              >
                {nbHits === null
                  ? t("store.viewResults")
                  : `${t("store.viewResults")} · ${nbHits}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FiltersDrawer