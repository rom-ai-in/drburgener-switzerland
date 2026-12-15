"use client"

import { useId, useState } from "react"

import Collapse from "@modules/common/components/collapse"

/** Au-delà de ce volume, la suite du texte se déploie à la demande. */
const LONG_COPY = 600

/**
 * Bloc éditorial SEO de fin de page catégorie (textes du site d'origine) :
 * surtitre + titre + paragraphes ; texte long = premier paragraphe visible,
 * suite dans un Collapse (« Lire la suite » / « Réduire »). Le texte replié
 * reste dans le DOM (indexable).
 */
export default function CategorySeo({
  eyebrow,
  title,
  paragraphs,
  moreLabel,
  lessLabel,
}: {
  eyebrow: string
  title: string
  paragraphs: string[]
  moreLabel: string
  lessLabel: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const titleId = `${id}-title`
  const moreId = `${id}-more`

  // plus de 2 paragraphes, ou texte long (les écritures CJK sont denses :
  // le seuil en caractères seul ne suffit pas)
  const long =
    paragraphs.length > 2 ||
    (paragraphs.length > 1 && paragraphs.join(" ").length > LONG_COPY)
  const lead = long ? paragraphs.slice(0, 1) : paragraphs
  const rest = long ? paragraphs.slice(1) : []

  return (
    <section
      className="border-t border-hairline pb-16 pt-12 small:pb-24 small:pt-16"
      aria-labelledby={titleId}
      data-testid="category-seo"
    >
      <div className="max-w-3xl">
        <p className="t-eyebrow">{eyebrow}</p>
        <h2 id={titleId} className="mt-4 t-block-title">
          {title}
        </h2>
        <div className="mt-6 space-y-5">
          {lead.map((p, i) => (
            <p key={i} className="t-body">
              {p}
            </p>
          ))}
        </div>
        {long && (
          <>
            <Collapse open={open} id={moreId} className="space-y-5 pt-5">
              {rest.map((p, i) => (
                <p key={i} className="t-body">
                  {p}
                </p>
              ))}
            </Collapse>
            <button
              type="button"
              className="mt-6 t-link"
              aria-expanded={open}
              aria-controls={moreId}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? lessLabel : moreLabel}
            </button>
          </>
        )}
      </div>
    </section>
  )
}
