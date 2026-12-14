"use client"

import { usePathname, useRouter } from "next/navigation"

import { useT } from "@lib/i18n"
import { useLiveSearchParams } from "@lib/util/use-live-search-params"
import type { SortOptions } from "@lib/util/sort-products"

/**
 * Sélecteur de tri — pages serveur (catégorie, collection).
 * Même langage que la toolbar du store : select natif sous-liné,
 * chevrons fins, uppercase tracking luxe. JAMAIS de tri par prix
 * (exclusion explicite Romain, déc 2026). L'URL fait foi :
 * ?sortBy=created_at, la page est réinitialisée à chaque changement.
 */
const SortSelect = ({ current }: { current?: SortOptions }) => {
  const t = useT()
  const router = useRouter()
  const pathname = usePathname()
  const liveParams = useLiveSearchParams()

  const sortBy =
    (liveParams.get("sortBy") as SortOptions | null) || current || ""

  const onChange = (value: string) => {
    const params = new URLSearchParams(liveParams.toString())
    params.delete("page")
    if (value) {
      params.set("sortBy", value)
    } else {
      params.delete("sortBy")
    }
    const queryString = params.toString()
    router.push(queryString ? `${pathname}?${queryString}` : pathname)
  }

  return (
    <label
      className="relative flex h-10 items-center gap-3"
      data-testid="sort-select-wrap"
    >
      <span className="hidden text-[0.62rem] font-medium uppercase tracking-[0.2em] text-ink-muted small:inline">
        {t("store.sortBy")}
      </span>
      <select
        value={sortBy}
        onChange={(event) => onChange(event.target.value)}
        aria-label={t("store.sortBy")}
        data-testid="sort-select"
        className="h-10 cursor-pointer appearance-none border-b border-hairline bg-transparent pl-1 pr-6 text-[0.72rem] uppercase tracking-[0.12em] text-ink outline-none transition-colors duration-200 hover:border-gold-deep focus:border-gold-deep"
      >
        <option value="">{t("store.sort.relevance")}</option>
        <option value="created_at">{t("store.sort.newest")}</option>
      </select>
      <svg
        aria-hidden
        className="pointer-events-none absolute right-1 h-3 w-3 text-ink-muted"
        viewBox="0 0 12 12"
        fill="none"
      >
        <path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </label>
  )
}

export default SortSelect