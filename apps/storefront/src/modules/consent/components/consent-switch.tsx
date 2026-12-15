"use client"

import { clx } from "@modules/common/components/ui"

/**
 * Interrupteur accessible (role="switch") — cible tactile 44 × 56 px, piste
 * 24 × 44 px. `locked` = catégorie obligatoire : toujours active, annoncée
 * comme indisponible mais reste focalisable (aria-disabled, pas disabled).
 */
export default function ConsentSwitch({
  checked,
  locked = false,
  onChange,
  labelledBy,
  describedBy,
}: {
  checked: boolean
  locked?: boolean
  onChange?: (next: boolean) => void
  labelledBy: string
  describedBy?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-disabled={locked || undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => {
        if (!locked) onChange?.(!checked)
      }}
      className={clx(
        "-me-1.5 inline-flex h-11 w-14 shrink-0 items-center justify-center",
        locked ? "cursor-not-allowed" : "cursor-pointer"
      )}
    >
      <span
        aria-hidden="true"
        className={clx(
          "relative block h-6 w-11 rounded-full border transition-colors duration-300 ease-luxury motion-reduce:transition-none",
          locked
            ? "border-gold-deep bg-gold-deep"
            : checked
              ? "border-ink bg-ink"
              : "border-ink-muted bg-transparent"
        )}
      >
        <span
          className={clx(
            "absolute start-[3px] top-1/2 block h-4 w-4 -translate-y-1/2 rounded-full transition-transform duration-300 ease-luxury motion-reduce:transition-none",
            checked ? "translate-x-5 bg-ivory rtl:-translate-x-5" : "translate-x-0 bg-ink-muted"
          )}
        />
      </span>
    </button>
  )
}
