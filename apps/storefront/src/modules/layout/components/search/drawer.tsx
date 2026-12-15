"use client"

import { XMark } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import React, { useEffect, useState } from "react"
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

  // Échap ferme + verrouille le scroll du body.
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen, close])

  // Focus sur le champ à l'ouverture (l'autoFocus natif est ignoré tant
  // que le container est `invisible` au montage).
  useEffect(() => {
    if (!isOpen) return
    const t = window.setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>(
        '[data-testid="search-input"]'
      )
      input?.focus()
    }, 320)
    return () => window.clearTimeout(t)
  }, [isOpen])

  if (!mounted) return null

  return createPortal(
    <div
      className={clx(
        "fixed inset-0 z-[75]",
        isOpen ? "visible" : "invisible pointer-events-none"
      )}
      aria-hidden={!isOpen}
    >
      {/* Fond assombri — clic = fermeture */}
      <div
        onClick={close}
        className={clx(
          "absolute inset-0 bg-noir/40 backdrop-blur-sm transition-opacity duration-300 ease-luxury",
          isOpen ? "opacity-100" : "opacity-0"
        )}
        data-testid="search-backdrop"
      />

      {/* Panneau */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("search.title")}
        data-testid="search-drawer"
        className={clx(
          "absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-hairline bg-ivory-paper text-ink shadow-[-20px_0_50px_-25px_rgba(20,17,12,0.12)] transition-transform duration-300 ease-luxury",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4">
          <h2 className="font-display text-base font-medium uppercase tracking-[0.28em] text-ink">
            {t("search.title")}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={t("common.close")}
            className="flex h-11 w-11 items-center justify-center text-ink-soft transition-colors hover:text-gold-deep"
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
