import { Label } from "@modules/common/components/ui"
import React, { useEffect, useImperativeHandle, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
}

/**
 * Champ OUVERT — registre luxe : label capitales au-dessus, filet hairline
 * sous le champ, focus → or. Jamais de boîte grise, jamais de label flottant
 * cassé (les anciens tokens starter bg-transparent n'existaient pas →
 * champ transparent avec label superposé).
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type, name, label, touched: _touched, required, topLabel, ...props }, ref) => {
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [inputType, setInputType] = useState(type)

    useEffect(() => {
      if (type === "password" && showPassword) {
        setInputType("text")
      }

      if (type === "password" && !showPassword) {
        setInputType("password")
      }
    }, [type, showPassword])

    useImperativeHandle(ref, () => inputRef.current!)

    return (
      <div className="flex flex-col w-full gap-1.5">
        {(topLabel || label) && (
          <Label>
            {topLabel || label}
            {required && <span className="text-rose-500"> *</span>}
          </Label>
        )}
        <div className="relative flex items-center border-b border-hairline transition-colors duration-200 focus-within:border-gold-soft">
          <input
            type={inputType}
            name={name}
            required={required}
            className="block w-full bg-transparent border-none py-2.5 pr-8 text-[0.95rem] text-ink placeholder:text-ink-muted/40 outline-none appearance-none"
            {...props}
            ref={inputRef}
          />
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              className="absolute right-0 text-ink-muted hover:text-ink transition-colors focus:outline-none"
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input