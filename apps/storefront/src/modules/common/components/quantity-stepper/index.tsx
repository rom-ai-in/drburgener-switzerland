"use client"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"

/**
 * Sélecteur de quantité canonique (− 1 +) : même hauteur que le bouton
 * principal (h-12), filet hairline, boutons 44 px, annoncé aux lecteurs
 * d'écran (role=group + libellé + valeur en direct).
 */
export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  disabled,
  className,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  className?: string
}) {
  const t = useT()
  const btn =
    "flex h-full w-11 items-center justify-center text-ink transition-colors duration-200 hover:text-gold-deep disabled:cursor-not-allowed disabled:text-ink-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-gold-deep"
  return (
    <div
      role="group"
      aria-label={t("common.quantity")}
      className={clx("flex h-12 shrink-0 items-stretch border border-hairline", className)}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={t("pdp.qtyLess")}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M3 8h10" />
        </svg>
      </button>
      <output
        aria-live="polite"
        className="flex w-8 items-center justify-center text-sm tabular-nums text-ink"
        data-testid="product-quantity"
      >
        {value}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label={t("pdp.qtyMore")}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M3 8h10M8 3v10" />
        </svg>
      </button>
    </div>
  )
}
