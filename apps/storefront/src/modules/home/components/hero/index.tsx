import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"
import DotLine from "@modules/common/components/dot-line"
import { getServerT } from "@lib/i18n/server"

// Campagne TIME RENEW (photo lifestyle du site actuel, sans texte incrusté).
const HERO_IMG =
  "/media/2026/12/TIMERENEW5.webp"

const Hero = async () => {
  const t = await getServerT()
  return (
    <section className="w-full bg-ivory-paper" data-testid="hero">
      <div className="grid min-h-[70vh] grid-cols-1 small:min-h-[86vh] small:grid-cols-2">
        {/* ── Zone image (droite sur desktop, haute sur mobile) ── */}
        <div className="relative order-1 h-[52vh] small:order-2 small:h-auto">
          <Image
            src={HERO_IMG}
            alt={t("hero.alt")}
            fill
            priority
            quality={75}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            className="absolute inset-y-0 left-0 hidden w-px bg-gold/50 small:block"
            aria-hidden="true"
          />
        </div>

        {/* ── Zone texte : surface ivoire dédiée, toujours lisible ── */}
        <div className="order-2 flex items-center small:order-1">
          <div className="mx-auto w-full max-w-[680px] px-6 py-14 small:px-16 small:py-20">
            <p className="t-eyebrow mb-6 flex items-center gap-4">
              <span className="h-px w-9 shrink-0 bg-gold-soft" aria-hidden="true" />
              <span>
                <DotLine text={t("hero.eyebrow")} />
              </span>
            </p>

            <h1
              className="font-display text-display-sm font-light leading-[1.08] tracking-tight text-ink small:text-6xl"
              data-testid="hero-title"
            >
              {t("hero.titlePre")}
              <em className="italic text-gold-deep">{t("hero.titleEm")}</em>
              {t("hero.titlePost")}
            </h1>

            <p className="mt-7 max-w-[46ch] text-body font-light leading-relaxed text-ink-soft">
              {t("hero.copy")}
            </p>

            <div className="mt-10 flex flex-col gap-3 xsmall:flex-row xsmall:flex-wrap xsmall:items-center xsmall:gap-4">
              <LocalizedClientLink
                href="/store"
                className={buttonVariants({ variant: "primary" })}
                data-testid="hero-cta-shop"
              >
                {t("hero.ctaShop")}
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/contact"
                className={buttonVariants({ variant: "secondary" })}
                data-testid="hero-cta-clinic"
              >
                {t("home.clinic.eyebrow")}
              </LocalizedClientLink>
            </div>

            <p className="t-label mt-12 [text-wrap:balance]">
              <DotLine text={t("hero.trust")} />
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
