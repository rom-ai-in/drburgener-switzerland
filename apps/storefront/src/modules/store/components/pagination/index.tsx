"use client"

import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"
import { usePathname, useRouter } from "next/navigation"

/**
 * Pagination serveur (catégories / collections) — modèle Louis Vuitton :
 * chevrons fins ‹ › + numéros de page en texte pur, page active = or
 * souligné fin. Préserve les autres paramètres d'URL (?sortBy,
 * ?optionValueIds…). Les tokens starter (font-display text-2xl font-light, text-ink-*)
 * sont supprimés.
 */
export function Pagination({
  page,
  totalPages,
  "data-testid": dataTestid,
}: {
  page: number
  totalPages: number
  "data-testid"?: string
}) {
  const t = useT()
  const router = useRouter()
  const pathname = usePathname()

  const handlePageChange = (newPage: number) => {
    // window.location.search au moment du clic — aucun hook de lecture
    // d'URL côté SSR (risque d'hydratation), comportement identique.
    const params = new URLSearchParams(window.location.search)
    params.set("page", newPage.toString())
    window.dispatchEvent(new Event("drb:navigate"))
    router.push(`${pathname}?${params.toString()}`)
  }

  const pageButton = (p: number, isCurrent: boolean) => (
    <button
      key={p}
      type="button"
      onClick={() => handlePageChange(p)}
      disabled={isCurrent}
      aria-current={isCurrent ? "page" : undefined}
      data-testid="pagination-page"
      className={clx(
        "flex h-11 min-w-[2.75rem] items-center justify-center px-1.5 text-sm tracking-caps-sm transition-colors duration-200",
        isCurrent
          ? "font-medium text-gold-deep underline decoration-gold-soft underline-offset-[6px]"
          : "text-ink-soft hover:text-gold-deep"
      )}
    >
      {p}
    </button>
  )

  const ellipsis = (key: string) => (
    <span
      key={key}
      className="flex h-11 cursor-default items-center px-1 text-meta text-ink-muted"
    >
      …
    </span>
  )

  const arrow = (direction: "prev" | "next") => {
    const disabled = direction === "prev" ? page <= 1 : page >= totalPages
    return (
      <button
        type="button"
        onClick={() =>
          handlePageChange(direction === "prev" ? page - 1 : page + 1)
        }
        disabled={disabled}
        aria-label={
          direction === "prev"
            ? t("store.pagination.prev")
            : t("store.pagination.next")
        }
        data-testid={`pagination-${direction}`}
        className="flex h-11 w-9 items-center justify-center text-ink-soft transition-colors duration-200 hover:text-gold-deep disabled:cursor-default disabled:opacity-35 disabled:hover:text-ink-soft"
      >
        <svg
          aria-hidden
          className="h-4 w-4"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
        >
          {direction === "prev" ? (
            <path d="M10 2L4 8l6 6" />
          ) : (
            <path d="M6 2l6 6-6 6" />
          )}
        </svg>
      </button>
    )
  }

  const renderPageButtons = () => {
    const buttons = []

    if (totalPages <= 7) {
      for (let p = 1; p <= totalPages; p++) {
        buttons.push(pageButton(p, p === page))
      }
    } else if (page <= 4) {
      for (let p = 1; p <= 5; p++) {
        buttons.push(pageButton(p, p === page))
      }
      buttons.push(ellipsis("ellipsis1"))
      buttons.push(pageButton(totalPages, totalPages === page))
    } else if (page >= totalPages - 3) {
      buttons.push(pageButton(1, 1 === page))
      buttons.push(ellipsis("ellipsis2"))
      for (let p = totalPages - 4; p <= totalPages; p++) {
        buttons.push(pageButton(p, p === page))
      }
    } else {
      buttons.push(pageButton(1, 1 === page))
      buttons.push(ellipsis("ellipsis3"))
      for (let p = page - 1; p <= page + 1; p++) {
        buttons.push(pageButton(p, p === page))
      }
      buttons.push(ellipsis("ellipsis4"))
      buttons.push(pageButton(totalPages, totalPages === page))
    }

    return buttons
  }

  return (
    <div
      className="mt-16 flex w-full justify-center"
      data-testid={dataTestid}
    >
      <nav
        className="flex items-center gap-1"
        aria-label={t("store.pagination.label")}
      >
        {arrow("prev")}
        {renderPageButtons()}
        {arrow("next")}
      </nav>
    </div>
  )
}

export default Pagination