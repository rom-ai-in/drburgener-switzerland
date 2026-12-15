import Image from "next/image"

import { getEditorial } from "@lib/content/editorial"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rail from "@modules/common/components/rail"
import { Reveal } from "@modules/common/components/reveal"

/** Revue de presse — 3 derniers articles illustrés de la page Presse. */
export default async function PressStrip() {
  const t = await getServerT()
  const { content } = await getEditorial()
  const articles = (content.maison.press?.articles ?? [])
    .filter((a) => a.image)
    .slice(0, 3)
  if (!articles.length) return null
  return (
    <section className="section bg-ivory-deep" data-testid="press-strip">
      <div className="content-container">
        <Reveal className="mb-10 flex flex-col items-start gap-5 small:flex-row small:items-end small:justify-between small:gap-6">
          <div>
            <p className="t-eyebrow mb-4 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
              {t("home.press.eyebrow")}
            </p>
            <h2 className="t-section-title">{t("home.press.title")}</h2>
          </div>
          <LocalizedClientLink href="/maison/press" className="t-link shrink-0">
            {t("home.press.cta")}
          </LocalizedClientLink>
        </Reveal>
        <Rail label={t("home.press.title")} itemsClassName="small:gap-x-6">
          {articles.map((a) => (
            <li
              key={a.title}
              className="w-[80vw] shrink-0 snap-start xsmall:w-[56vw] small:w-auto small:min-w-0 small:flex-1"
            >
              <LocalizedClientLink href="/maison/press" className="group block">
                <div className="relative aspect-[2/1] w-full overflow-hidden bg-ivory">
                  <Image
                    src={a.image!.src}
                    alt={a.image!.alt}
                    fill
                    quality={75}
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 56vw, 33vw"
                    className="object-cover transition-transform duration-900 ease-out group-hover:scale-105"
                  />
                </div>
                <p className="t-label mt-5">{a.publication}</p>
                <h3 className="t-item-title mt-2 transition-colors duration-200 group-hover:text-gold-deep">
                  {a.title}
                </h3>
              </LocalizedClientLink>
            </li>
          ))}
        </Rail>
      </div>
    </section>
  )
}
