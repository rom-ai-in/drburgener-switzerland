"use client"

import { useOverlay } from "@lib/hooks/use-overlay"
import { XMarkMini } from "@medusajs/icons"
import clsx from "clsx"
import { useRef } from "react"
import { useClearRefinements, useStats } from "react-instantsearch"

import { useT } from "@lib/i18n"
import StoreRefinements from "@modules/store/components/store-refinements"
import { SortButtons } from "./sort-buttons"
import { buttonVariants } from "@modules/common/components/ui"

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

  // Comportement canonique des calques (Échap, scroll verrouillé, focus
  // piégé puis rendu au bouton « Filtres »). Les filtres ne changent que la
  // query string : le tiroir reste ouvert pendant qu'on affine.
  const panelRef = useRef<HTMLDivElement>(null)
  useOverlay({ open, onClose, panelRef, initialFocusRef: closeButtonRef })

  return (
    <div className="relative z-lightbox" aria-hidden={!open} inert={!open || undefined}>
      {/* voile */}
      <div
        aria-hidden
        onClick={onClose}
        data-testid="filters-scrim"
        className={clsx(
          "fixed inset-0 bg-noir/40 backdrop-blur-[2px] transition-opacity ease-luxury",
          open
            ? "opacity-100 duration-500"
            : "pointer-events-none opacity-0 duration-300",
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
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("store.refineTitle")}
            data-testid="filters-drawer"
            className={clsx(
              "flex h-full w-full flex-col bg-ivory-paper shadow-[-24px_0_64px_-32px_rgba(20,17,12,0.16)] transition-transform ease-luxury small:w-[50vw] small:min-w-[480px] small:max-w-[720px]",
              open
                ? "translate-x-0 duration-500"
                : "translate-x-full duration-300",
            )}
          >
            {/* en-tête éditorial */}
            <div className="drawer-header">
              <h2 className="drawer-title">{t("store.refineTitle")}</h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={t("common.close")}
                data-testid="close-filters-button"
                className="drawer-close"
              >
                <XMarkMini />
              </button>
            </div>

            {/* corps — tri (mobile) puis filtres */}
            <div className="drawer-body flex-1 overflow-y-auto overscroll-contain pb-12 no-scrollbar">
              <div className="border-b border-hairline py-6 small:hidden">
                <span className="t-eyebrow mb-4 block">
                  {t("store.sortBy")}
                </span>
                <SortButtons currencyCode={currencyCode} />
              </div>
              <StoreRefinements currencyCode={currencyCode} />
            </div>

            {/* pied — actions */}
            <div className="drawer-body flex items-center gap-3 border-t border-hairline py-5">
              {canRefine && (
                <button
                  type="button"
                  onClick={clearAll}
                  data-testid="clear-all-button"
                  className={buttonVariants({ variant: "quiet", className: "shrink-0" })}
                >
                  {t("common.clearAll")}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                data-testid="apply-filters-button"
                className={buttonVariants({ className: "flex-1" })}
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