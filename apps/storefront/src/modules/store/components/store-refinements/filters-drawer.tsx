"use client"

import { XMarkMini } from "@medusajs/icons"
import {
  Dialog,
  DialogPanel,
  Transition,
} from "@headlessui/react"
import { Fragment, useEffect } from "react"
import { useClearRefinements, useStats } from "react-instantsearch"

import { useT } from "@lib/i18n"
import StoreRefinements from "@modules/store/components/store-refinements"
import { SortButtons } from "./sort-buttons"

/**
 * Drawer de filtres — modèle Louis Vuitton :
 * - plein écran sur mobile, MOITIÉ DE PAGE sur desktop (50vw, 480→720 px) ;
 * - voile noir 40 % + blur, clic / Échap = fermeture ;
 * - structure headlessui IDENTIQUE au drawer panier (Dialog racine +
 *   Transition enfants, sans `appear`) — le seul pattern éprouvé ici.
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

  // Verrouille le scroll du body pendant l'ouverture.
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} className="relative z-[90]">
      {/* voile */}
      <Transition
        show={open}
        as={Fragment}
        enter="transition-opacity duration-300 ease-luxury"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity duration-250 ease-luxury"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div
          aria-hidden
          onClick={onClose}
          data-testid="filters-scrim"
          className="fixed inset-0 bg-noir/40 backdrop-blur-[2px]"
        />
      </Transition>

      {/* panneau */}
      <div className="fixed inset-0 overflow-hidden">
        <div className="absolute inset-y-0 right-0 flex max-w-full">
          <Transition
            show={open}
            as={Fragment}
            enter="transition-transform duration-400 ease-luxury"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transition-transform duration-300 ease-luxury"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <DialogPanel
              data-testid="filters-drawer"
              className="flex h-full w-full flex-col bg-ivory-paper shadow-[-24px_0_64px_-32px_rgba(20,17,12,0.16)] small:w-[50vw] small:min-w-[480px] small:max-w-[720px]"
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
            </DialogPanel>
          </Transition>
        </div>
      </div>
    </Dialog>
  )
}

export default FiltersDrawer
