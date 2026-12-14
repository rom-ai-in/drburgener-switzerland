import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"

// Campagne TIME RENEW (photo lifestyle du site actuel, sans texte incrusté).
const HERO_IMG =
  "https://drburgener.com/wp-content/uploads/2026/12/TIMERENEW5.jpeg"

const Hero = async () => {
  const t = await getServerT()
  return (
    <section className="w-full bg-ivory-paper" data-testid="hero">
      <div className="grid min-h-[70vh] grid-cols-1 small:min-h-[86vh] small:grid-cols-2">
        {/* ── Zone image (droite sur desktop, haute sur mobile) ── */}
        <div className="relative order-1 h-[52vh] small:order-2 small:h-auto">
          <Image
            src={HERO_IMG}
            alt="TIME RENEW — Swiss longevity skincare by Dr Burgener Switzerland"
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
          <div className="mx-auto w-full max-w-[600px] px-6 py-14 small:px-12 small:py-20 lg:px-16">
            <p className="mb-6 flex items-center gap-4 text-[0.66rem] font-medium uppercase tracking-[0.34em] text-gold-deep">
              <span className="h-px w-9 bg-gold-soft" aria-hidden="true" />
              {t("hero.eyebrow")}
            </p>

            <h1
              className="font-display text-[2.5rem] font-light leading-[1.08] tracking-tight text-ink small:text-[3.4rem] lg:text-6xl"
              data-testid="hero-title"
            >
              {t("hero.titlePre")}
              <em className="italic text-gold-deep">{t("hero.titleEm")}</em>
              {t("hero.titlePost")}
            </h1>

            <p className="mt-7 max-w-[46ch] text-[0.95rem] font-light leading-relaxed text-ink-soft">
              {t("hero.copy")}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <LocalizedClientLink
                href="/store"
                className="inline-flex min-h-[48px] items-center justify-center border border-ink bg-ink px-9 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ivory-paper transition-colors duration-300 hover:border-gold-deep hover:bg-gold-deep"
                data-testid="hero-cta-shop"
              >
                {t("hero.ctaShop")}
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/contact"
                className="inline-flex min-h-[48px] items-center justify-center border border-ink/25 bg-transparent px-9 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:border-gold-deep hover:text-gold-deep"
                data-testid="hero-cta-clinic"
              >
                {t("home.clinic.eyebrow")}
              </LocalizedClientLink>
            </div>

            <p className="mt-12 text-[0.6rem] uppercase tracking-[0.24em] text-ink-muted">
              {t("hero.trust")}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
