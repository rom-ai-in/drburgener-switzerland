import Image from "next/image"

import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Reveal } from "@modules/common/components/reveal"

import FounderFilm from "./founder-film"

/**
 * Le mot de la fondatrice — portrait de Dr Pauline Burgener à son bureau,
 * lettre à la première personne (texte du site actuel) et signature
 * manuscrite (PNG détouré du site, teinté or via masque CSS `.signature`).
 */
export default async function FounderLetter() {
  const t = await getServerT()
  return (
    <section className="section bg-ivory-deep" data-testid="founder-letter">
      <div className="content-container grid grid-cols-1 items-center gap-12 small:grid-cols-12 small:gap-16">
        <Reveal className="relative aspect-[4/5] w-full overflow-hidden bg-ivory small:col-span-5">
          <Image
            src="/media/2024/05/pauline-burgener-lettre.webp"
            alt={t("home.founder.alt")}
            fill
            quality={75}
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover object-[50%_30%]"
          />
        </Reveal>

        <Reveal delay={120} className="small:col-span-6 small:col-start-7">
          <p className="t-eyebrow mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
            {t("home.founder.eyebrow")}
          </p>
          <h2 className="t-section-title">{t("home.founder.title")}</h2>
          <blockquote className="mt-8 max-w-xl">
            <p className="font-display text-xl font-light leading-relaxed text-ink small:text-2xl small:leading-relaxed">
              {t("home.founder.lead")}
            </p>
            <p className="t-body mt-5">{t("home.founder.copy")}</p>
          </blockquote>
          <figure className="mt-10">
            <span
              role="img"
              aria-label={t("home.founder.signatureAlt")}
              className="signature block h-11 w-52 bg-gold-deep"
            />
            <figcaption className="mt-4">
              <span className="t-label block text-ink">Dr Pauline Burgener</span>
              <span className="t-meta mt-1 block">{t("home.founder.role")}</span>
            </figcaption>
          </figure>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
            <FounderFilm />
            <LocalizedClientLink href="/maison/history" className="t-link">
              {t("home.founder.cta")}
            </LocalizedClientLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
