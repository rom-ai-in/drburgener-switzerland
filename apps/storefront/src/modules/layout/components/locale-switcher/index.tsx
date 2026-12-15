"use client"

import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react"
import { useTransition } from "react"

import { updateLocale } from "@lib/data/locale-actions"
import { Locale } from "@lib/data/locales"

// Compact display labels for the brand's launch languages.
const SHORT_LABELS: Record<string, string> = {
  "en-US": "EN",
  "fr-FR": "FR",
  "de-DE": "DE",
  "it-IT": "IT",
  "es-ES": "ES",
  "pt-PT": "PT",
  "ja-JP": "JA",
  "zh-CN": "中文",
  "ko-KR": "KO",
  "ar-SA": "AR",
}

const shortLabel = (code: string): string =>
  SHORT_LABELS[code] ?? code.split("-")[0].toUpperCase()

type LocaleSwitcherProps = {
  locales: Locale[]
  currentLocale: string | null
}

/**
 * Desktop locale switcher for the header. Self-contained (no side-menu
 * toggleState). Selecting a language persists it via `updateLocale` (cookie +
 * cart) and refreshes the route so the RTL/lang script + content re-render.
 */
export default function LocaleSwitcher({
  locales,
  currentLocale,
}: LocaleSwitcherProps) {
  const [isPending, startTransition] = useTransition()

  if (!locales || locales.length === 0) return null

  // Resolve the active locale. /store/locales is sorted alphabetically (ar-SA
  // first), so locales[0] is NOT a safe default — prefer the brand's primary
  // language (en-US) when no locale cookie is set, then fall back to locales[0].
  const active =
    locales.find(
      (l) => l.code.toLowerCase() === (currentLocale ?? "").toLowerCase(),
    ) ??
    locales.find((l) => l.code === "en-US") ??
    locales[0]
  const value = active.code

  const onChange = (code: string) => {
    if (!code || code === value) return
    startTransition(async () => {
      await updateLocale(code)
      // Full reload so the head locale script re-runs and applies lang/dir.
      // A client-side router.refresh() would NOT re-execute that script,
      // leaving RTL (and the lang attribute) unapplied after a switch.
      window.location.reload()
    })
  }

  return (
    <Listbox
      as="div"
      value={value}
      onChange={onChange}
      disabled={isPending}
      className="relative hidden small:flex items-center"
    >
      <ListboxButton
        className="flex items-center gap-1.5 text-2xs font-medium uppercase tracking-caps text-ink-soft transition-colors hover:text-gold-deep focus:outline-none"
        data-testid="locale-switcher-button"
      >
        <span>{isPending ? "…" : shortLabel(value)}</span>
        <svg
          className="h-3 w-3 opacity-70"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </ListboxButton>

      <ListboxOptions
        transition
        className="absolute right-0 top-full z-header mt-3 w-56 origin-top-right border border-hairline bg-ivory-paper py-2 shadow-[0_12px_32px_-16px_rgba(17,17,17,0.12)] transition duration-300 ease-luxury focus:outline-none data-[closed]:-translate-y-1 data-[closed]:opacity-0 data-[leave]:duration-200 rtl:left-0 rtl:right-auto"
        data-testid="locale-switcher-options"
      >
        {locales.map((l) => (
          <ListboxOption
            key={l.code}
            value={l.code}
            className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-2xs font-medium uppercase tracking-caps text-ink-soft transition-colors hover:bg-ivory-deep hover:text-gold-deep data-[focus]:bg-ivory-deep"
          >
            <span>{shortLabel(l.code)}</span>
            <span className="normal-case tracking-normal text-ink-muted">
              {l.name}
            </span>
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  )
}