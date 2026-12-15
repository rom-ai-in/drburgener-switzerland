"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { useT } from "@lib/i18n"
import {
  WISHLIST_TOAST_EVENT,
  type WishlistToastDetail,
} from "@lib/wishlist/store"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import X from "@modules/common/icons/x"

/**
 * Toast LV : « L'article X a été ajouté à votre wishlist — Voir votre
 * wishlist ». Mobile : en bas, au-dessus de la barre d'achat ; desktop :
 * sous l'en-tête, à droite (à gauche en RTL). Disparaît après 5 s.
 */
export default function WishlistToast({ loggedIn }: { loggedIn: boolean | null }) {
  const t = useT()
  const [toast, setToast] = useState<(WishlistToastDetail & { id: number }) | null>(null)
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)
  const timer = useRef<number>(0)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<WishlistToastDetail>).detail
      if (!detail) return
      setToast({ ...detail, id: Date.now() })
      setVisible(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setVisible(false), 5000)
    }
    window.addEventListener(WISHLIST_TOAST_EVENT, onToast)
    return () => {
      window.removeEventListener(WISHLIST_TOAST_EVENT, onToast)
      window.clearTimeout(timer.current)
    }
  }, [])

  if (!mounted) return null

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      data-testid="wishlist-toast"
      data-visible={visible}
      className={clx(
        "fixed inset-x-3 z-drawer border border-hairline bg-ivory-paper shadow-[0_18px_40px_-18px_rgba(17,17,17,0.25)] transition-[opacity,transform,visibility] duration-500 ease-luxury",
        "bottom-[calc(var(--bottom-bar,0px)+0.75rem)] small:bottom-auto small:end-8 small:start-auto small:top-28 small:w-[400px]",
        visible
          ? "visible translate-y-0 opacity-100"
          : "invisible translate-y-2 opacity-0 small:-translate-y-2"
      )}
    >
      {toast && (
        <div className="flex items-start gap-x-4 p-5">
          <div className="min-w-0 flex-1">
            <p className="t-body text-ink">
              {t(toast.added ? "wishlist.toastAdded" : "wishlist.toastRemoved", {
                name: toast.name,
              })}
            </p>
            <LocalizedClientLink
              href="/wishlist"
              onClick={() => setVisible(false)}
              className="t-link mt-2"
              data-testid="wishlist-toast-link"
            >
              {t("wishlist.view")}
            </LocalizedClientLink>
            {toast.added && loggedIn === false && (
              <p className="t-meta mt-3 border-t border-hairline pt-3">
                <LocalizedClientLink
                  href="/account"
                  onClick={() => setVisible(false)}
                  className="underline decoration-hairline underline-offset-4 transition-colors hover:text-ink"
                >
                  {t("wishlist.loginPrompt")}
                </LocalizedClientLink>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label={t("common.close")}
            className="-me-3 -mt-3 flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft transition-colors hover:text-ink"
          >
            <X />
          </button>
        </div>
      )}
    </div>,
    document.body
  )
}
