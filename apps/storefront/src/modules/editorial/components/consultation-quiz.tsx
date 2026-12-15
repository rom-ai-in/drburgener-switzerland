"use client"

import { useEffect, useState } from "react"

import type { Consultation, EditorialImage } from "@lib/content/editorial/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"
import { useT } from "@lib/i18n"
import AddRitualToBag from "./add-ritual-to-bag"

type RitualSummary = {
  title: string
  intro: string
  hero?: EditorialImage
  /** handles produits des étapes (« Ajouter le rituel complet au panier ») */
  handles?: string[]
}

/** Rituel → catégorie catalogue « type de peau » correspondante. */
const SKIN_CATEGORY: Record<string, string> = {
  "mature-skin": "mature-skin",
  "sensitive-skin": "sensitive-skin",
  "dry-skin": "dry-skin",
  "oily-skin": "oily-skin",
  "combination-skin": "combined-skin",
  "hyperpigmented-skin": "hyperpigmented-skin",
}

/**
 * Consultation de peau — une question par écran (pattern LV « appointment »),
 * barre de progression hairline, réponses en grandes cibles tactiles (≥ 56 px),
 * résultat = rituel recommandé + sélection catalogue du type de peau.
 */
export default function ConsultationQuiz({
  quiz,
  rituals,
  discoverLabel,
  initialResult,
}: {
  quiz: Consultation
  rituals: Record<string, RitualSummary>
  discoverLabel: string
  /** `?result=<slug>` : lien partagé qui rouvre directement le résultat */
  initialResult?: string
}) {
  const t = useT()
  const total = quiz.questions.length
  const opened = initialResult && rituals[initialResult] ? initialResult : undefined
  const [index, setIndex] = useState(opened ? total : 0)
  const [answers, setAnswers] = useState<Record<string, string>>(
    opened ? { skin: opened } : {}
  )
  const [copied, setCopied] = useState(false)
  const done = index >= total
  const q = quiz.questions[Math.min(index, total - 1)]

  const choose = (value: string) => {
    setAnswers((a) => ({ ...a, [q.id]: value }))
    setIndex((i) => i + 1)
  }

  const skin = answers.skin
  const ritual = skin ? rituals[skin] : undefined

  // URL partageable : /[cc]/consultation?result=<slug> tant que le résultat est affiché
  useEffect(() => {
    const url = new URL(window.location.href)
    const want = done && ritual && skin ? skin : null
    if (url.searchParams.get("result") === want) return
    if (want) url.searchParams.set("result", want)
    else url.searchParams.delete("result")
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
  }, [done, ritual, skin])

  const shareResult = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt(t("wishlist.shareFallback"), window.location.href)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[720px]" data-testid="consultation-quiz">
      <div
        className="h-px w-full bg-hairline"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(index, total)}
      >
        <div
          className="h-px bg-gold-deep transition-[width] duration-600 ease-luxury"
          style={{ width: `${(Math.min(index, total) / total) * 100}%` }}
        />
      </div>

      {!done ? (
        <div key={q.id} className="animate-fade-up pt-10 small:pt-14">
          <p className="t-label">
            {quiz.stepLabel
              .replace("{n}", String(index + 1))
              .replace("{total}", String(total))}
          </p>
          <h2 className="t-block-title mt-4 text-balance">{q.question}</h2>
          <ul className="mt-8 divide-y divide-hairline border-y border-hairline">
            {q.options.map((o) => {
              const selected = answers[q.id] === o.value
              return (
                <li key={o.value}>
                  <button
                    type="button"
                    onClick={() => choose(o.value)}
                    aria-pressed={selected}
                    data-testid="quiz-option"
                    className={`flex min-h-[56px] w-full items-center justify-between gap-6 py-4 text-left text-body transition-colors duration-200 hover:text-gold-deep ${
                      selected ? "text-gold-deep" : "text-ink"
                    }`}
                  >
                    <span>{o.label}</span>
                    <span aria-hidden className="text-ink-muted">
                      →
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="t-link mt-8"
            >
              {quiz.back}
            </button>
          )}
        </div>
      ) : (
        <div className="animate-fade-up pt-10 text-center small:pt-14" data-testid="quiz-result">
          <p className="t-eyebrow">{quiz.resultTitle}</p>
          {ritual ? (
            <>
              {ritual.hero && (
                <div className="mx-auto mt-8 aspect-[4/5] w-full max-w-[360px] overflow-hidden bg-ivory-deep">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ritual.hero.src}
                    alt={ritual.hero.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <h2 className="t-section-title mt-8 text-balance">{ritual.title}</h2>
              <p className="t-body mx-auto mt-5 max-w-[560px]">{quiz.resultIntro}</p>
              <p className="t-body mx-auto mt-3 max-w-[560px]">{ritual.intro}</p>
              {ritual.handles && ritual.handles.length > 0 && skin && (
                <AddRitualToBag
                  handles={ritual.handles}
                  ritualSlug={skin}
                  className="mx-auto mt-10 max-w-[560px]"
                />
              )}
              <div className="mt-8 flex flex-col items-center justify-center gap-4 small:flex-row">
                <LocalizedClientLink
                  href={`/rituals/${skin}`}
                  className={buttonVariants({
                    variant: "secondary",
                    size: "large",
                    className: "w-full small:w-auto",
                  })}
                  data-testid="quiz-see-ritual"
                >
                  {quiz.seeRitual}
                </LocalizedClientLink>
                {skin && SKIN_CATEGORY[skin] && (
                  <LocalizedClientLink
                    href={`/categories/${SKIN_CATEGORY[skin]}`}
                    className={buttonVariants({
                      variant: "quiet",
                      size: "large",
                      className: "w-full small:w-auto",
                    })}
                  >
                    {discoverLabel}
                  </LocalizedClientLink>
                )}
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={shareResult}
                  className="t-link"
                  data-testid="quiz-share-result"
                >
                  <span aria-live="polite">
                    {copied ? t("wishlist.shareCopied") : t("ritual.addAllShareResult")}
                  </span>
                </button>
              </div>
            </>
          ) : null}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                setAnswers({})
                setIndex(0)
              }}
              className="t-link"
            >
              {quiz.restart}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
