"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { useT } from "@lib/i18n"
import { saveConsent, type ConsentRecord } from "@lib/consent/store"
import useOverlay from "@lib/hooks/use-overlay"
import { buttonVariants, clx } from "@modules/common/components/ui"

import ConsentSwitch from "./consent-switch"
import PrivacyLink from "./privacy-link"

type Draft = { analytics: boolean; marketing: boolean }

const CATEGORIES = [
  { id: "necessary", locked: true },
  { id: "analytics", locked: false },
  { id: "marketing", locked: false },
] as const

/**
 * Préférences cookies — dialogue modal (useOverlay : Échap, focus piégé et
 * rendu au déclencheur, défilement verrouillé, fermeture au changement de
 * route). Feuille en bas sur mobile, fenêtre centrée sur desktop.
 */
export default function ConsentPreferences({
  open,
  consent,
  onClose,
  onSaved,
}: {
  open: boolean
  consent: ConsentRecord | null
  onClose: () => void
  onSaved: () => void
}) {
  const t = useT()
  const panelRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [draft, setDraft] = useState<Draft>({ analytics: false, marketing: false })

  useEffect(() => setMounted(true), [])
  // chaque ouverture repart du choix enregistré (refusé par défaut)
  useEffect(() => {
    if (!open) return
    setDraft({
      analytics: consent?.categories.analytics ?? false,
      marketing: consent?.categories.marketing ?? false,
    })
  }, [open, consent])

  useOverlay({ open, onClose, panelRef })

  if (!mounted) return null

  const commit = (choice: Draft) => {
    saveConsent(choice)
    onSaved()
  }

  return createPortal(
    <div
      aria-hidden={!open || undefined}
      inert={!open || undefined}
      className={clx(
        "fixed inset-0 z-modal flex items-end justify-center transition-[opacity,visibility] duration-300 ease-luxury motion-reduce:transition-none small:items-center small:p-6",
        open ? "visible opacity-100" : "invisible pointer-events-none opacity-0"
      )}
    >
      <div className="absolute inset-0 bg-noir/60" aria-hidden="true" onClick={onClose} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drb-consent-prefs-title"
        aria-describedby="drb-consent-prefs-intro"
        tabIndex={-1}
        data-testid="consent-preferences"
        className={clx(
          "relative flex max-h-[90vh] w-full flex-col bg-ivory-paper shadow-[0_20px_50px_-20px_rgba(17,17,17,0.18)] transition-transform duration-500 ease-luxury motion-reduce:transition-none small:max-w-xl small:border small:border-hairline",
          open ? "translate-y-0" : "translate-y-6"
        )}
      >
        <div className="drawer-header">
          <h2 id="drb-consent-prefs-title" className="drawer-title">
            {t("consent.prefs.title")}
          </h2>
          <button type="button" onClick={onClose} className="drawer-close" aria-label={t("common.close")}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="drawer-body min-h-0 flex-1 overflow-y-auto py-6">
          <p id="drb-consent-prefs-intro" className="t-body">
            {t("consent.prefs.intro")}{" "}
            <PrivacyLink className="text-ink underline decoration-hairline underline-offset-4 transition-colors duration-300 hover:text-gold-deep hover:decoration-gold-deep" />
          </p>

          <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
            {CATEGORIES.map((c) => {
              const checked = c.id === "necessary" ? true : draft[c.id]
              return (
                <li key={c.id} className="flex items-start justify-between gap-x-6 py-5">
                  <div className="min-w-0">
                    <h3
                      id={`drb-consent-${c.id}`}
                      className="text-xs font-medium uppercase tracking-caps text-ink"
                    >
                      {t(`consent.cat.${c.id}.title`)}
                    </h3>
                    <p id={`drb-consent-${c.id}-desc`} className="mt-1.5 t-meta leading-relaxed">
                      {t(`consent.cat.${c.id}.body`)}
                    </p>
                    {c.locked && <p className="mt-2 t-label text-gold-deep">{t("consent.alwaysOn")}</p>}
                  </div>
                  <ConsentSwitch
                    checked={checked}
                    locked={c.locked}
                    labelledBy={`drb-consent-${c.id}`}
                    describedBy={`drb-consent-${c.id}-desc`}
                    onChange={
                      c.locked
                        ? undefined
                        : (next) => setDraft((d) => ({ ...d, [c.id]: next }))
                    }
                  />
                </li>
              )
            })}
          </ul>
        </div>

        <div className="shrink-0 border-t border-hairline px-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 small:px-8 small:pb-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => commit({ analytics: false, marketing: false })}
              className={buttonVariants({ variant: "secondary", size: "small", className: "w-full px-3" })}
            >
              {t("consent.rejectAll")}
            </button>
            <button
              type="button"
              onClick={() => commit({ analytics: true, marketing: true })}
              className={buttonVariants({ variant: "secondary", size: "small", className: "w-full px-3" })}
            >
              {t("consent.acceptAll")}
            </button>
          </div>
          <button
            type="button"
            onClick={() => commit(draft)}
            className={buttonVariants({ variant: "primary", size: "medium", className: "mt-3 w-full" })}
            data-testid="consent-save"
          >
            {t("consent.save")}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
