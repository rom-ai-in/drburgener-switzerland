import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Reveal } from "@modules/common/components/reveal"
import { buttonVariants } from "@modules/common/components/ui"

import AmbientVideo from "../ambient-video"

/** Idées cadeaux — film « écrin sous la neige » du site actuel (sans texte). */
export default async function GiftIdeas() {
  const t = await getServerT()
  return (
    <section className="section bg-ivory" data-testid="gift-ideas">
      <div className="content-container grid grid-cols-1 items-center gap-10 small:grid-cols-2 small:gap-16">
        <Reveal>
          <AmbientVideo
            src="/media/films/gift-ideas.mp4"
            poster="/media/films/gift-ideas.webp"
            label={t("home.gifts.alt")}
            className="aspect-square w-full"
          />
        </Reveal>
        <Reveal delay={120}>
          <p className="t-eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
            {t("home.dest.gifts.eyebrow")}
          </p>
          <h2 className="t-section-title">{t("home.dest.gifts.title")}</h2>
          <p className="t-body mt-6 max-w-md">{t("home.gifts.copy")}</p>
          <LocalizedClientLink
            href="/categories/gifts"
            className={buttonVariants({ variant: "primary", className: "mt-10" })}
          >
            {t("home.dest.gifts.cta")}
          </LocalizedClientLink>
        </Reveal>
      </div>
    </section>
  )
}
