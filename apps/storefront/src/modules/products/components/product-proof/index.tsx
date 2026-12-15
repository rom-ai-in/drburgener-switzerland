import { HttpTypes } from "@medusajs/types"
import { getServerT, resolveLocale } from "@lib/i18n/server"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"

import { footnoteMarkers, getProductProof } from "./data"

/**
 * Preuves produit, pleine largeur (modèle La Prairie / LV) :
 *  1. Résultats — grands chiffres + allégation + renvoi de note (*) ;
 *  2. Ingrédients clés — cartes sobres numérotées ;
 *  3. Conseils d'application — étapes numérotées.
 * Chaque bloc n'est rendu QUE si la donnée publiée existe (aucun contenu inventé).
 */
export default async function ProductProof({
  product,
}: {
  product: HttpTypes.StoreProduct
}) {
  const [t, locale] = await Promise.all([getServerT(), resolveLocale()])
  const proof = getProductProof(product, locale)
  const { clinical, keyIngredients, howTo, tested } = proof

  if (!clinical.length && !keyIngredients.length && !howTo.length) return null

  const { markerOf, notes } = footnoteMarkers(clinical)

  return (
    <section
      className="border-t border-hairline bg-ivory-paper"
      data-testid="product-proof"
      aria-label={t("pdp.proof.label")}
    >
      <div className="content-container flex flex-col gap-y-16 py-16 small:gap-y-24 small:py-24">
        {clinical.length > 0 && (
          <div data-testid="product-results">
            <Reveal>
              <p className="t-eyebrow">{t("pdp.proof.resultsEyebrow")}</p>
              <h2 className="t-section-title mt-3">{t("pdp.proof.resultsTitle")}</h2>
            </Reveal>
            <RevealGroup
              as="ul"
              className="mt-10 grid grid-cols-1 border-t border-hairline xsmall:grid-cols-2 small:mt-12 small:grid-cols-3 medium:grid-cols-5"
            >
              {clinical.map((r, i) => (
                <li
                  key={`${r.value}-${i}`}
                  className="flex flex-col gap-y-3 border-b border-hairline py-8 xsmall:pr-6 medium:border-b-0 medium:py-10"
                  data-testid="product-result"
                >
                  <span className="font-display text-display font-light leading-none text-ink">
                    {r.value}
                    {markerOf[i] && (
                      <sup className="ms-0.5 align-super text-base text-ink-muted">
                        {markerOf[i]}
                      </sup>
                    )}
                  </span>
                  <span className="max-w-[24ch] text-sm leading-6 text-ink-soft">
                    {r.claim}
                  </span>
                </li>
              ))}
            </RevealGroup>
            {(notes.length > 0 || tested) && (
              <div className="mt-6 flex flex-col gap-y-1.5" data-testid="product-results-notes">
                {notes.map((n) => (
                  <p key={n.marker} className="t-meta leading-5">
                    <span aria-hidden="true">{n.marker}</span> {n.text}
                  </p>
                ))}
                {tested && <p className="t-meta leading-5">{tested}</p>}
              </div>
            )}
          </div>
        )}

        {keyIngredients.length > 0 && (
          <div data-testid="product-key-ingredients">
            <Reveal>
              <p className="t-eyebrow">{t("pdp.proof.ingredientsEyebrow")}</p>
              <h2 className="t-section-title mt-3">{t("pdp.proof.ingredientsTitle")}</h2>
            </Reveal>
            <RevealGroup
              as="ul"
              className="mt-10 grid grid-cols-1 gap-x-8 xsmall:grid-cols-2 small:mt-12 small:grid-cols-3"
            >
              {keyIngredients.map((k, i) => (
                <li
                  key={`${k.name}-${i}`}
                  className="flex gap-x-5 border-t border-hairline py-6"
                  data-testid="product-key-ingredient"
                >
                  <span
                    className="w-7 shrink-0 font-display text-xl font-light leading-snug text-gold-soft"
                    aria-hidden="true"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex min-w-0 flex-col gap-y-2">
                    <h3 className="t-item-title break-words">{k.name}</h3>
                    {k.benefit && <p className="text-sm leading-6 text-ink-soft">{k.benefit}</p>}
                  </div>
                </li>
              ))}
            </RevealGroup>
          </div>
        )}

        {howTo.length > 0 && (
          <div
            className="grid grid-cols-1 gap-y-10 small:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] small:gap-x-16"
            data-testid="product-how-to"
          >
            <Reveal>
              <p className="t-eyebrow">{t("pdp.howto.eyebrow")}</p>
              <h2 className="t-section-title mt-3">{t("pdp.howto.title")}</h2>
            </Reveal>
            <RevealGroup as="ol" className="flex flex-col border-t border-hairline">
              {howTo.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-x-6 border-b border-hairline py-6"
                  data-testid="product-how-to-step"
                >
                  <span className="flex w-16 shrink-0 flex-col gap-y-1">
                    <span className="t-label">{t("pdp.howto.step")}</span>
                    <span className="font-display text-2xl font-light leading-none text-ink">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <p className="t-body min-w-0 pt-0.5">{step}</p>
                </li>
              ))}
            </RevealGroup>
          </div>
        )}
      </div>
    </section>
  )
}
