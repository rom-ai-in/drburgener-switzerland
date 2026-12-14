"use client"

import { usePathname, useRouter } from "next/navigation"
import { useCallback, useMemo } from "react"

import {
  OPTION_VALUE_QUERY_KEY,
  parseOptionValueIds,
} from "@lib/util/product-option-filters"
import { useLiveSearchParams } from "@lib/util/use-live-search-params"
import OptionsPicker from "./options-picker"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  hideOptionsPicker?: boolean
  "data-testid"?: string
}

const RefinementList = ({
  sortBy,
  hideOptionsPicker = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  // useSearchParams() de next/navigation ne se re-synchronise pas de façon
  // fiable après un router.push (même URL, searchParams nouveaux) : les
  // données serveur se mettent à jour mais l'état client reste figé.
  // useLiveSearchParams suit window.location en temps réel.
  const liveParams = useLiveSearchParams()

  const updateQueryParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(liveParams.toString())
      updater(params)

      params.delete("page")

      const queryString = params.toString()
      const currentQuery = liveParams.toString()
      const nextPath = queryString ? `${pathname}?${queryString}` : pathname
      const currentPath = currentQuery
        ? `${pathname}?${currentQuery}`
        : pathname

      if (nextPath !== currentPath) {
        router.push(nextPath)
      }
    },
    [pathname, router, liveParams]
  )

  const setQueryParams = (name: string, value: string) =>
    updateQueryParams((params) => params.set(name, value))

  const selectedOptionValueIds = useMemo(
    () =>
      parseOptionValueIds(
        liveParams as unknown as Parameters<typeof parseOptionValueIds>[0]
      ),
    [liveParams]
  )

  // L'URL fait foi : le surlignage suit immédiatement le clic, même si le
  // re-render serveur du tri est encore en cours.
  const sortByFromUrl =
    (liveParams.get("sortBy") as SortOptions | null) || sortBy

  const setOptionValueIds = (valueIds: string[]) =>
    updateQueryParams((params) => {
      params.delete(OPTION_VALUE_QUERY_KEY)
      valueIds.forEach((valueId) =>
        params.append(OPTION_VALUE_QUERY_KEY, valueId)
      )
    })

  return (
    <div className="flex flex-col gap-12 py-4 mb-8 small:px-0 pl-6 small:min-w-[250px] small:ml-[1.675rem]">
      <SortProducts
        sortBy={sortByFromUrl}
        setQueryParams={setQueryParams}
        data-testid={dataTestId}
      />
      {!hideOptionsPicker && (
        <OptionsPicker
          selectedValueIds={selectedOptionValueIds}
          setOptionValueIds={setOptionValueIds}
        />
      )}
    </div>
  )
}

export default RefinementList