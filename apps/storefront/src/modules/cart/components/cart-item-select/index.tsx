"use client"

import { clx } from "@modules/common/components/ui"
import { SelectHTMLAttributes, forwardRef } from "react"

type CartItemSelectProps = {
  label?: string
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "size">

/**
 * Sélecteur de quantité canonique : même grammaire que « Trier par »
 * (select natif, filet bas hairline, chevron fin), cible tactile 40 px.
 */
const CartItemSelect = forwardRef<HTMLSelectElement, CartItemSelectProps>(
  ({ className, children, label, ...props }, ref) => {
    return (
      <label className={clx("relative inline-flex h-10 items-center gap-x-3", className)}>
        {label && <span className="t-label">{label}</span>}
        <span className="relative inline-flex items-center">
          <select
            ref={ref}
            {...props}
            className="h-10 min-w-[3.5rem] cursor-pointer appearance-none border-b border-hairline bg-transparent pl-1 pr-6 text-sm text-ink outline-none transition-colors duration-200 hover:border-gold-deep focus:border-gold-deep"
          >
            {children}
          </select>
          <svg
            aria-hidden
            className="pointer-events-none absolute right-1 h-3 w-3 text-ink-muted"
            viewBox="0 0 12 12"
            fill="none"
          >
            <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </span>
      </label>
    )
  }
)

CartItemSelect.displayName = "CartItemSelect"

export default CartItemSelect
