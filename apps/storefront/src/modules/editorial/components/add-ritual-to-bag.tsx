"use client"

import { useState } from "react"
import { useParams } from "next/navigation"

import { track, toItem } from "@lib/analytics/track"
import { addRitualToCart, type RitualCartResult } from "@lib/data/ritual-cart"
import { useT } from "@lib/i18n"
import { notifyCartUpdated } from "@lib/util/cart-events"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, clx } from "@modules/common/components/ui"

/**
 * Bouton principal « Ajouter le rituel complet au panier » : ajoute en un
 * clic chaque soin du rituel (voir lib/data/ritual-cart.ts), ouvre le
 * mini-panier (notifyCartUpdated), annonce « n produits ajoutés ».
 */
export default function AddRitualToBag({
  handles,
  ritualSlug,
  className,
  align = "center",
}: {
  handles: string[]
  ritualSlug: string
  className?: string
  align?: "center" | "start"
}) {
  const t = useT()
  const { countryCode } = useParams() as { countryCode: string }
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<RitualCartResult | null>(null)
  const count = new Set(handles).size

  if (!count) return null

  const onClick = async () => {
    if (busy) return
    setBusy(true)
    setResult(null)
    try {
      const res = await addRitualToCart(handles, countryCode)
      setResult(res)
      if (res.ok && res.added.length) {
        notifyCartUpdated()
        track("add_to_cart", {
          currency: res.currency ?? undefined,
          items: res.added.map((a, i) =>
            toItem({
              handle: a.handle,
              title: a.title,
              variant: a.variant,
              price: a.price,
              quantity: 1,
              index: i,
              listId: `ritual-${ritualSlug}`,
              listName: "ritual",
            })
          ),
        })
      }
    } catch {
      setResult({ ok: false, error: "network" })
    } finally {
      setBusy(false)
    }
  }

  const skipped = result?.ok ? result.alreadyInCart.length + result.unavailable.length : 0

  return (
    <div
      className={clx(
        "flex flex-col gap-y-4",
        align === "center" ? "items-center text-center" : "items-start",
        className
      )}
      data-testid="add-ritual-to-bag"
    >
      <Button
        type="button"
        size="large"
        onClick={onClick}
        isLoading={busy}
        className="w-full whitespace-normal px-6 text-center leading-snug small:w-auto"
        data-testid="add-ritual-button"
      >
        {t("ritual.addAll")}
      </Button>
      <div aria-live="polite" className="min-h-[1.5rem]">
        {!result ? (
          <p className="t-meta">{t("ritual.addAllNote", { count })}</p>
        ) : result.ok ? (
          <div
            className={clx("flex flex-col gap-y-1", align === "center" ? "items-center" : "items-start")}
            data-testid="add-ritual-result"
          >
            <p className="t-body text-ink" data-added={result.added.length}>
              {result.added.length
                ? t("ritual.addAllDone", { count: result.added.length })
                : t("ritual.addAllNone")}
            </p>
            {skipped > 0 && result.added.length > 0 && (
              <p className="t-meta">{t("ritual.addAllSkipped", { count: skipped })}</p>
            )}
            <LocalizedClientLink href="/cart" className="t-link mt-1">
              {t("ritual.addAllViewBag")}
            </LocalizedClientLink>
          </div>
        ) : (
          <p role="alert" className="t-meta text-danger">
            {t("ritual.addAllError")}
          </p>
        )}
      </div>
    </div>
  )
}
