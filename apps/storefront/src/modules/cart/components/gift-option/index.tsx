"use client"

import { saveCartGift } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import { GIFT_MESSAGE_MAX, type GiftOption } from "@lib/samples"
import Collapse from "@modules/common/components/collapse"
import { clx } from "@modules/common/components/ui"
import { useCallback, useEffect, useId, useRef, useState } from "react"

type GiftOptionProps = {
  gift: GiftOption
  className?: string
}

const DEBOUNCE_MS = 700

/**
 * « Cette commande est un cadeau » — case à cocher qui révèle le message
 * personnel (250 caractères) et la promesse d'écrin signature sans prix.
 * La case s'enregistre immédiatement, le message après une courte pause de
 * frappe (et au blur) ; la page n'est jamais bloquée pendant l'écriture.
 */
const GiftOptionField = ({ gift, className }: GiftOptionProps) => {
  const t = useT()
  const id = useId()
  const [isGift, setIsGift] = useState(gift.is_gift)
  const [message, setMessage] = useState(gift.message ?? "")
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  )
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latest = useRef({ isGift, message })
  latest.current = { isGift, message }
  const savedKey = useRef(`${gift.is_gift}|${gift.message ?? ""}`)

  const persist = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    const { isGift: g, message: m } = latest.current
    const key = `${g}|${g ? m.trim() : ""}`
    if (key === savedKey.current) return
    setStatus("saving")
    const res = await saveCartGift({ is_gift: g, message: g ? m : "" }).catch(
      () => ({ ok: false as const, error: "network" })
    )
    if (res.ok) savedKey.current = key
    setStatus(res.ok ? "saved" : "error")
  }, [])

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => void persist(), DEBOUNCE_MS)
  }, [persist])

  // Dernière écriture en attente au démontage (navigation vers le checkout).
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current)
        void persist()
      }
    },
    [persist]
  )

  const remaining = GIFT_MESSAGE_MAX - message.length

  return (
    <section
      className={clx("border-b border-hairline py-5", className)}
      data-testid="gift-option"
    >
      <div className="flex items-start gap-x-3">
        <input
          id={`${id}-gift`}
          type="checkbox"
          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-gold-deep"
          checked={isGift}
          onChange={(e) => {
            setIsGift(e.target.checked)
            latest.current = { ...latest.current, isGift: e.target.checked }
            void persist()
          }}
          aria-controls={`${id}-panel`}
          aria-expanded={isGift}
          data-testid="gift-checkbox"
        />
        <label htmlFor={`${id}-gift`} className="flex cursor-pointer flex-col">
          <span className="t-block-title">{t("cart.gift.title")}</span>
          <span className="mt-1 t-meta">{t("cart.gift.subtitle")}</span>
        </label>
      </div>

      <Collapse open={isGift} id={`${id}-panel`} className="pt-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-message`} className="t-label">
            {t("cart.gift.messageLabel")} — {t("checkout.extra.optional")}
          </label>
          <div className="border-b border-hairline transition-colors duration-200 focus-within:border-gold-soft">
            <textarea
              id={`${id}-message`}
              rows={3}
              maxLength={GIFT_MESSAGE_MAX}
              value={message}
              placeholder={t("cart.gift.messagePlaceholder")}
              onChange={(e) => {
                setMessage(e.target.value)
                latest.current = { ...latest.current, message: e.target.value }
                schedule()
              }}
              onBlur={() => void persist()}
              aria-describedby={`${id}-count`}
              className="block w-full resize-none border-none bg-transparent py-2.5 text-body text-ink outline-none placeholder:text-ink-muted/40"
              data-testid="gift-message"
            />
          </div>
          <div className="flex items-center justify-between gap-x-4">
            <span className="t-meta" aria-live="polite">
              {status === "saving"
                ? t("cart.gift.saving")
                : status === "saved"
                  ? t("cart.gift.saved")
                  : ""}
            </span>
            <span
              id={`${id}-count`}
              className="text-2xs text-ink-muted"
              data-testid="gift-message-count"
            >
              {t("cart.gift.remaining", { count: remaining })}
            </span>
          </div>
        </div>
        <p className="mt-5 flex items-start gap-x-3 text-meta leading-snug text-ink-soft">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden
            className="mt-0.5 shrink-0 text-ink"
          >
            <rect x="3.5" y="8.5" width="17" height="12" />
            <path d="M3.5 12.5h17M12 8.5v12M12 8.5C10.5 5 7 4.5 7 6.5S10 8.5 12 8.5Zm0 0c1.5-3.5 5-4 5-2s-3 2-5 2Z" />
          </svg>
          {t("cart.gift.reassurance")}
        </p>
      </Collapse>

      {status === "error" && (
        <p role="alert" className="mt-3 bg-danger-bg px-4 py-3 t-meta text-danger">
          {t("cart.gift.error")}
        </p>
      )}
    </section>
  )
}

export default GiftOptionField
