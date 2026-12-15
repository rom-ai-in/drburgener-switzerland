"use client"

import { MagnifyingGlass } from "@medusajs/icons"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { useT } from "@lib/i18n"
import { recordRecentSearch } from "@lib/util/recent-searches"
import { buttonVariants } from "@modules/common/components/ui"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
}

/**
 * Champ de la page de résultats : formulaire GET natif (fonctionne sans
 * JavaScript) ; avec JS, navigation client sans rechargement de page.
 */
const SearchForm = ({ countryCode, defaultValue = "", className }: SearchFormProps) => {
  const t = useT()
  const router = useRouter()
  const [value, setValue] = useState(defaultValue)

  return (
    <form
      role="search"
      method="get"
      action={`/${countryCode}/search`}
      className={className}
      onSubmit={(event) => {
        event.preventDefault()
        const q = value.replace(/\s+/g, " ").trim()
        if (!q || q === defaultValue) return
        recordRecentSearch(q)
        window.dispatchEvent(new Event("drb:navigate"))
        router.push(`/${countryCode}/search?q=${encodeURIComponent(q)}`)
      }}
      {...{
        toolname: "search_products",
        tooldescription: "Search the store's products by keyword or by need (semantic search)",
      }}
    >
      <label htmlFor="search-q" className="sr-only">
        {t("common.search")}
      </label>
      <div className="flex items-center gap-x-3 border-b border-hairline pb-2 transition-colors duration-300 focus-within:border-gold-deep">
        <MagnifyingGlass className="shrink-0 text-ink-muted" />
        <input
          id="search-q"
          type="search"
          name="q"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={t("search.overlayPlaceholder")}
          autoComplete="off"
          enterKeyHint="search"
          className="w-full min-w-0 bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className={buttonVariants({ variant: "secondary", size: "small", className: "shrink-0" })}
        >
          {t("search.button")}
        </button>
      </div>
    </form>
  )
}

export default SearchForm
