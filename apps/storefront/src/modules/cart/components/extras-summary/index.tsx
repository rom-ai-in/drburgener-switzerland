"use client"

import { useT } from "@lib/i18n"
import type { GiftOption, SampleChoice } from "@lib/samples"
import { typo } from "@lib/util/typography"
import { clx } from "@modules/common/components/ui"

type ExtrasSummaryProps = {
  samples: SampleChoice[]
  gift: GiftOption
  /** sidebar = lignes compactes du récapitulatif ; section = bloc de la confirmation */
  variant?: "sidebar" | "section"
  className?: string
}

/**
 * Récapitulatif « Vos échantillons offerts » + « Commande cadeau » —
 * récapitulatif checkout et page de confirmation. Rien si aucun choix.
 */
const ExtrasSummary = ({
  samples,
  gift,
  variant = "sidebar",
  className,
}: ExtrasSummaryProps) => {
  const t = useT()
  if (!samples.length && !gift.is_gift) return null

  if (variant === "sidebar") {
    return (
      <div
        className={clx("flex flex-col gap-y-4", className)}
        data-testid="extras-summary"
      >
        {samples.length > 0 && (
          <div>
            <p className="t-label">{t("cart.samples.yours")}</p>
            <ul className="mt-2 flex flex-col gap-y-1.5">
              {samples.map((s) => (
                <li
                  key={s.handle}
                  className="flex items-baseline justify-between gap-x-4 text-meta text-ink-soft"
                  data-testid="extras-sample"
                >
                  <span className="min-w-0">{typo(s.title)}</span>
                  <span className="shrink-0 text-2xs uppercase tracking-caps-sm text-ink-muted">
                    {t("cart.samples.free")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {gift.is_gift && (
          <div data-testid="extras-gift">
            <p className="t-label">{t("cart.gift.summaryTitle")}</p>
            <p className="mt-2 text-meta text-ink-soft">
              {t("cart.gift.reassurance")}
            </p>
            {gift.message && (
              <p className="mt-2 whitespace-pre-line break-words text-meta italic text-ink">
                {t("cart.gift.quoted", { message: gift.message })}
              </p>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <section
      className={clx("border-t border-hairline pt-8", className)}
      data-testid="extras-summary"
    >
      <div className="grid grid-cols-1 gap-8 xsmall:grid-cols-2">
        {samples.length > 0 && (
          <div>
            <h2 className="t-block-title">{t("cart.samples.yours")}</h2>
            <ul className="mt-4 flex flex-col gap-y-2">
              {samples.map((s) => (
                <li
                  key={s.handle}
                  className="t-body"
                  data-testid="extras-sample"
                >
                  {typo(s.title)}
                  <span className="ms-2 text-2xs uppercase tracking-caps-sm text-ink-muted">
                    {t("cart.samples.free")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {gift.is_gift && (
          <div data-testid="extras-gift">
            <h2 className="t-block-title">{t("cart.gift.summaryTitle")}</h2>
            <p className="mt-4 t-body">{t("cart.gift.reassurance")}</p>
            {gift.message && (
              <figure className="mt-4 border-s border-hairline ps-4">
                <figcaption className="t-label">
                  {t("cart.gift.messageLabel")}
                </figcaption>
                <blockquote className="mt-2 whitespace-pre-line break-words font-display text-xl font-light italic text-ink">
                  {gift.message}
                </blockquote>
              </figure>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default ExtrasSummary
