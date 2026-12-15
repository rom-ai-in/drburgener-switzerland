import { getServerT } from "@lib/i18n/server"
import { buttonVariants } from "@modules/common/components/ui"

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
          className="w-full bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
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
