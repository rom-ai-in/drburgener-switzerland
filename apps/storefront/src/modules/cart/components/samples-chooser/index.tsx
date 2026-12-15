"use client"

import { saveCartSamples } from "@lib/data/cart"
import { useT } from "@lib/i18n"
import {
  MAX_SAMPLES,
  type SampleChoice,
  type SampleOption,
} from "@lib/samples"
import { typo } from "@lib/util/typography"
import Collapse from "@modules/common/components/collapse"
import { clx } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import { useEffect, useId, useRef, useState, useTransition } from "react"

type SamplesChooserProps = {
  options: SampleOption[]
  selected: SampleChoice[]
  /** déplié à l'ouverture (panier) ou replié (checkout) */
  defaultOpen?: boolean
}

/**
 * « Échantillons offerts » — choix de 2 échantillons (optionnel), façon
 * maison de luxe : section repliable, tuiles image + nom + case, compteur
 * « 1/2 ». Enregistrement immédiat dans la metadata du panier (UI
 * optimiste, retour à l'état précédent en cas d'échec).
 */
const SamplesChooser = ({
  options,
  selected,
  defaultOpen = true,
}: SamplesChooserProps) => {
  const t = useT()
  const panelId = useId()
  const [open, setOpen] = useState(defaultOpen)
  const [picked, setPicked] = useState<string[]>(() =>
    selected.map((s) => s.handle)
  )
  const [error, setError] = useState(false)
  const [isPending, startTransition] = useTransition()
  const lastSaved = useRef(picked)

  // Panier revalidé côté serveur → resynchronise si la sélection a changé ailleurs.
  const selectedKey = selected.map((s) => s.handle).join("|")
  useEffect(() => {
    const next = selectedKey ? selectedKey.split("|") : []
    lastSaved.current = next
    setPicked(next)
  }, [selectedKey])

  if (!options.length) return null

  const full = picked.length >= MAX_SAMPLES

  const toggle = (handle: string) => {
    const isOn = picked.includes(handle)
    if (!isOn && full) return
    const next = isOn ? picked.filter((h) => h !== handle) : [...picked, handle]
    const previous = picked
    setPicked(next)
    setError(false)
    startTransition(async () => {
      const res = await saveCartSamples(
        next.map((h) => ({
          handle: h,
          title: options.find((o) => o.handle === h)?.title ?? h,
        }))
      ).catch(() => ({ ok: false as const, error: "network" }))
      if (res.ok) {
        lastSaved.current = next
      } else {
        setPicked(previous)
        setError(true)
      }
    })
  }

  return (
    <section
      className="border-y border-hairline"
      aria-labelledby={`${panelId}-title`}
      data-testid="samples-chooser"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-x-4 py-5 text-start"
        data-testid="samples-toggle"
      >
        <span className="flex min-w-0 flex-col">
          <span id={`${panelId}-title`} className="t-block-title">
            {t("cart.samples.title")}
          </span>
          <span className="mt-1 t-meta" data-testid="samples-subtitle">
            {!open && picked.length
              ? picked
                  .map((h) => typo(options.find((o) => o.handle === h)?.title ?? h))
                  .join(" · ")
              : t("cart.samples.subtitle")}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-x-3">
          <span
            className="text-2xs font-medium uppercase tracking-caps-sm text-ink-soft"
            aria-live="polite"
            data-testid="samples-counter"
          >
            {t("cart.samples.counter", {
              count: picked.length,
              max: MAX_SAMPLES,
            })}
          </span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            aria-hidden
            className={clx(
              "text-ink transition-transform duration-300 ease-luxury",
              open && "rotate-180"
            )}
          >
            <path d="M2 4.5 6 8.5l4-4" />
          </svg>
        </span>
      </button>

      <Collapse open={open} id={panelId} className="pb-6">
        <fieldset>
          <legend className="sr-only">{t("cart.samples.legend")}</legend>
          <ul
            className="grid grid-cols-2 gap-3 xsmall:grid-cols-3 medium:grid-cols-6"
            aria-busy={isPending || undefined}
          >
            {options.map((option) => {
              const checked = picked.includes(option.handle)
              const disabled = !checked && full
              const inputId = `${panelId}-${option.handle}`
              return (
                <li key={option.handle}>
                  <label
                    htmlFor={inputId}
                    className={clx(
                      "flex h-full cursor-pointer flex-col border p-3 transition-colors duration-200",
                      checked
                        ? "border-ink"
                        : "border-hairline hover:border-ink-muted",
                      disabled && "cursor-not-allowed opacity-50"
                    )}
                    data-testid="sample-tile"
                    data-checked={checked}
                  >
                    <Thumbnail
                      thumbnail={option.thumbnail}
                      size="square"
                      alt=""
                      className="border-0"
                    />
                    <span className="mt-3 flex items-start gap-x-2">
                      <input
                        id={inputId}
                        type="checkbox"
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-gold-deep disabled:cursor-not-allowed"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggle(option.handle)}
                        data-testid="sample-checkbox"
                        value={option.handle}
                      />
                      <span className="line-clamp-3 text-meta leading-snug text-ink">
                        {typo(option.title)}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
        <p className="mt-4 t-meta" aria-live="polite">
          {full ? t("cart.samples.full") : t("cart.samples.hint")}
        </p>
        {error && (
          <p role="alert" className="mt-3 bg-danger-bg px-4 py-3 t-meta text-danger">
            {t("cart.samples.error")}
          </p>
        )}
      </Collapse>
    </section>
  )
}

export default SamplesChooser
