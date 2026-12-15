"use client"

import { useT } from "@lib/i18n"
import { readViewed, RECENTLY_VIEWED_EVENT, ViewedProduct } from "@lib/util/recently-viewed"
import { typo } from "@lib/util/typography"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rail from "@modules/common/components/rail"
import CardImage from "@modules/products/components/card-image"
import { useEffect, useState } from "react"

/**
 * « Récemment consultés » (LV) : reprendre là où l'on s'était arrêté.
 * Rendu client uniquement (historique local) ; rien tant qu'il est vide.
 */
export default function RecentlyViewed({ exclude }: { exclude?: string }) {
  const t = useT()
  const [items, setItems] = useState<ViewedProduct[]>([])

  useEffect(() => {
    const load = () => setItems(readViewed().filter((p) => p.handle !== exclude))
    load()
    window.addEventListener(RECENTLY_VIEWED_EVENT, load)
    return () => window.removeEventListener(RECENTLY_VIEWED_EVENT, load)
  }, [exclude])

  if (!items.length) return null

  return (
    <section className="border-t border-hairline pt-12 small:pt-16" data-testid="recently-viewed">
      <h2 className="mb-8 t-section-title">{t("plp.recent")}</h2>
      <Rail label={t("plp.recent")}>
        {items.map((p) => (
          <li key={p.handle} className="w-[40vw] shrink-0 snap-start xsmall:w-[28vw] small:w-[calc((100%-7.5rem)/6)]">
            <LocalizedClientLink href={`/products/${p.handle}`} className="group block">
              <span className="relative block aspect-square overflow-hidden bg-white">
                {p.thumbnail && <CardImage src={p.thumbnail} alt={p.title} />}
              </span>
              <span className="mt-3 block t-product-name line-clamp-2 transition-colors duration-200 group-hover:text-gold-deep">
                {typo(p.title)}
              </span>
              {p.price && <span className="mt-1 block t-price">{p.price}</span>}
            </LocalizedClientLink>
          </li>
        ))}
      </Rail>
    </section>
  )
}
