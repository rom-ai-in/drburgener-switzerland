"use client"

import { HttpTypes } from "@medusajs/types"
import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"
import { useCallback, useEffect, useRef, useState } from "react"
import { useOverlay } from "@lib/hooks/use-overlay"

/**
 * Galerie PDP — maison de luxe.
 * - Images ENTIERES (object-contain, jamais recadées).
 * - Clic sur une image → lightbox plein écran (flèches, clavier, compteur,
 *   clic sur le voile pour fermer, scroll verrouillé).
 */
const ImageGallery = ({ images }: { images: HttpTypes.StoreProductImage[] }) => {
  const t = useT()
  const [displayAll, setDisplayAll] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)

  const close = useCallback(() => setLightbox(null), [])
  const step = useCallback(
    (dir: 1 | -1) =>
      setLightbox((i) =>
        i === null ? null : (i + dir + images.length) % images.length
      ),
    [images.length]
  )

  // Échap, scroll verrouillé, focus piégé/rendu : comportement canonique
  const panelRef = useRef<HTMLDivElement>(null)
  useOverlay({ open: lightbox !== null, onClose: close, panelRef })

  // flèches clavier
  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [lightbox, step])

  // balayage horizontal (mobile) : photo suivante / précédente
  const touchX = useRef<number | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
    touchX.current = null
    if (Math.abs(dx) > 48 && images.length > 1) step(dx < 0 ? 1 : -1)
  }

  if (!images.length) return null

  const shown = displayAll ? images : images.slice(0, 3)

  return (
    <div className="flex w-full flex-col gap-y-6">
      {shown.map((image, index) => (
        <button
          key={image.id}
          type="button"
          onClick={() => setLightbox(index)}
          aria-label={t("pdp.openPhoto", { n: index + 1 })}
          data-testid="gallery-image"
          className="group relative block w-full cursor-zoom-in overflow-hidden"
        >
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img
            src={image.url!}
            alt=""
            loading={index > 1 ? "lazy" : undefined}
            style={{ width: "100%", height: "auto" }}
            className="transition-transform duration-700 ease-luxury group-hover:scale-[1.015]"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center border border-gold-soft/60 bg-ivory-paper/80 text-gold-deep opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5M11 8v6M8 11h6" strokeLinecap="round" />
            </svg>
          </span>
        </button>
      ))}

      {images.length > 3 && (
        <button
          onClick={() => setDisplayAll((current) => !current)}
          className="border border-gold-deep px-4 py-2 text-xs text-gold-deep transition-colors duration-200 hover:bg-gold-deep hover:text-ivory"
        >
          {displayAll ? "—" : `+${images.length - 3}`}
        </button>
      )}

      {/* ---------- LIGHTBOX ---------- */}
      {lightbox !== null && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("pdp.openPhoto", { n: lightbox + 1 })}
          data-testid="gallery-lightbox"
          className="fixed inset-0 z-lightbox flex animate-overlay-in flex-col bg-noir/95 backdrop-blur-sm"
          onClick={close}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* barre supérieure */}
          <div
            className="flex items-center justify-between px-6 py-5"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-2xs font-medium uppercase tracking-caps-xl text-champagne/70">
              {lightbox + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={close}
              aria-label={t("common.close")}
              data-testid="lightbox-close"
              className="flex h-11 w-11 items-center justify-center text-champagne/80 transition-colors duration-200 hover:text-champagne"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* image + flèches */}
          <div className="relative flex flex-1 items-center justify-center px-4 pb-8">
            <button
              type="button"
              aria-label={t("pdp.prevPhoto")}
              data-testid="lightbox-prev"
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
              className={clx(
                "absolute left-3 z-raised flex h-12 w-12 items-center justify-center border border-champagne/25 text-champagne/80 transition-colors duration-200 hover:border-champagne/60 hover:text-champagne",
                images.length < 2 && "hidden"
              )}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img
              key={lightbox}
              src={images[lightbox].url!}
              alt=""
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-[88vw] animate-overlay-in select-none object-contain"
              draggable={false}
            />

            <button
              type="button"
              aria-label={t("pdp.nextPhoto")}
              data-testid="lightbox-next"
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
              className={clx(
                "absolute right-3 z-raised flex h-12 w-12 items-center justify-center border border-champagne/25 text-champagne/80 transition-colors duration-200 hover:border-champagne/60 hover:text-champagne",
                images.length < 2 && "hidden"
              )}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ImageGallery
