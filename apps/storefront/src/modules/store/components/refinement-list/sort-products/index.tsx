"use client"

export type SortOptions = "price_asc" | "price_desc" | "created_at"

type SortProductsProps = {
  sortBy: SortOptions
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

const sortOptions: { value: SortOptions; label: string }[] = [
  { value: "created_at", label: "Latest Arrivals" },
  { value: "price_asc", label: "Price Low → High" },
  { value: "price_desc", label: "Price High → Low" },
]

const SortProducts = ({
  sortBy,
  setQueryParams,
  "data-testid": dataTestId,
}: SortProductsProps) => {
  return (
    <div
      data-testid={dataTestId}
      className="flex flex-wrap items-center gap-x-5 gap-y-1"
    >
      <span className="text-2xs uppercase tracking-caps-lg text-gold-deep">
        Sort
      </span>
      {sortOptions.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => setQueryParams("sortBy", o.value)}
          className={`cursor-pointer border-b pb-0.5 text-2xs uppercase tracking-caps transition-colors duration-300 ${
            sortBy === o.value
              ? "border-gold-deep text-gold-deep"
              : "border-transparent text-ink-soft hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default SortProducts