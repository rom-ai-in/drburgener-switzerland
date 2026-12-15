"use client"

import { XMark } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import React, { useEffect, useRef, useState } from "react"
import { useOverlay } from "@lib/hooks/use-overlay"
import { createPortal } from "react-dom"
import { useT } from "@lib/i18n"

type SearchDrawerProps = {
  isOpen: boolean
  close: () => void
  inputRef: React.RefObject<HTMLInputElement | null>
  children: React.ReactNode
}

/**
 * Calque de recherche — modèle Louis Vuitton : un panneau pleine largeur qui
 * descend du haut, champ de saisie éditorial, résultats dessous. Portail →
 * document.body (le header à backdrop-filter rognerait un `fixed`). Bascule
 * CSS déterministe sur `isOpen` (HeadlessUI Transition n'aboutit pas dans un
 * portail). Échap, verrou de scroll, piège de focus : `useOverlay`.
 */
const SearchDrawer = ({ isOpen, close, inputRef, children }: SearchDrawerProps) => {
  const t = useT()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const panelRef = useRef<HTMLDivElement>(null)
  useOverlay({ open: isOpen, onClose: close, panelRef, initialFocusRef: inputRef, focusDelay: 80 })

  if (!mounted) return null

  return createPortal(
    <div
      className={clx(
        "fixed inset-0 z-modal",
        "transition-[visibility] duration-500",
        isOpen ? "visible" : "invisible pointer-events-none"
      )}
      aria-hidden={!isOpen}
      inert={!isOpen || undefined}
    >
      {/* Voile — clic = fermeture */}
      <div
        onClick={close}
        className={clx(
          "absolute inset-0 bg-noir/30 backdrop-blur-sm transition-opacity duration-500 ease-luxury",
          isOpen ? "opacity-100" : "opacity-0"
        )}
        data-testid="search-backdrop"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("search.title")}
        data-testid="search-drawer"
        className={clx(
          "absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto overscroll-contain border-b border-hairline bg-ivory-paper text-ink shadow-[0_30px_60px_-30px_rgba(20,17,12,0.25)] transition-transform duration-500 ease-luxury small:max-h-[90vh]",
          isOpen ? "translate-y-0" : "-translate-y-full"
        )}
      >
        <div className="content-container">
          <div className="flex h-16 items-center justify-between small:h-[72px]">
            <h2 className="t-eyebrow">{t("search.title")}</h2>
            <button
              type="button"
              onClick={close}
              aria-label={t("common.close")}
              className="drawer-close"
              data-testid="close-search-drawer"
            >
              <XMark />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default SearchDrawer
