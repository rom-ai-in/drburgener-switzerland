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
  children: React.ReactNode
}

/**
 * Drawer de recherche plein écran (portail → document.body, car le header
 * avec backdrop-filter crée un containing block qui rognerait un `fixed`).
 * Bascule CSS déterministe sur `isOpen` (pas de HeadlessUI Transition :
 * ses transitions n'aboutissent pas dans un portal).
 */
const SearchDrawer = ({ isOpen, close, children }: SearchDrawerProps) => {
  const t = useT()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // Échap, scroll verrouillé, focus piégé (champ de recherche focalisé à
  // l'ouverture, déclencheur refocalisé à la fermeture), fermeture au
  // changement de route.
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    inputRef.current = document.querySelector<HTMLInputElement>(
      '[data-testid="search-input"]'
    )
  })
  useOverlay({ open: isOpen, onClose: close, panelRef, initialFocusRef: inputRef, focusDelay: 120 })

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
      {/* Fond assombri — clic = fermeture */}
      <div
        onClick={close}
        className={clx(
          "absolute inset-0 bg-noir/40 backdrop-blur-sm transition-opacity duration-500 ease-luxury",
          isOpen ? "opacity-100" : "opacity-0"
        )}
        data-testid="search-backdrop"
      />

      {/* Panneau */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("search.title")}
        data-testid="search-drawer"
        className={clx(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-hairline bg-ivory-paper text-ink shadow-[-20px_0_50px_-25px_rgba(20,17,12,0.12)] transition-transform duration-500 ease-luxury rtl:left-0 rtl:right-auto rtl:border-l-0 rtl:border-r",
          isOpen ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"
        )}
      >
        <div className="drawer-header">
          <h2 className="drawer-title">
            {t("search.title")}
          </h2>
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
    </div>,
    document.body
  )
}

export default SearchDrawer
