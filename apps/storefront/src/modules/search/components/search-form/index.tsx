import { getServerT } from "@lib/i18n/server"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
}

/**
 * Plain GET form so search works without JavaScript. Styled as a luxury
 * search field: hairline input, gold submit.
 */
const SearchForm = async ({
  countryCode,
  defaultValue,
  className,
}: SearchFormProps) => {
  const t = await getServerT()
  return (
    <form
      role="search"
      method="get"
      action={`/${countryCode}/search`}
      className={className}
      {...{
        toolname: "search_products",
        tooldescription: "Search the store's products by keyword",
      }}
    >
      <label htmlFor="search-q" className="sr-only">
        {t("common.search")}
      </label>
      <div className="flex items-center gap-x-3 border-b border-hairline pb-2 transition-colors duration-300 focus-within:border-gold-deep">
        <input
          id="search-q"
          type="search"
          name="q"
          defaultValue={defaultValue}
          placeholder={t("common.searchPlaceholder")}
          className="w-full bg-transparent py-2 text-[0.9rem] tracking-[0.01em] text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className="shrink-0 border border-ink px-6 py-2.5 text-[0.62rem] font-medium uppercase tracking-[0.24em] text-ink transition-colors duration-300 hover:border-gold-deep hover:bg-gold-deep hover:text-white"
        >
          {t("search.button")}
        </button>
      </div>
    </form>
  )
}

export default SearchForm
