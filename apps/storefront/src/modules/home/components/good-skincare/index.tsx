import Image from "next/image"

import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Rail from "@modules/common/components/rail"
import { Reveal } from "@modules/common/components/reveal"
import { clx } from "@modules/common/components/ui"

// « Découvrez les bons soins pour votre peau » — les 5 portes d'entrée du
// site actuel, avec ses visuels d'origine (cadrage recentré sur le sujet).
const ENTRIES = [
  { key: "face", href: "/categories/face", img: "/media/2024/06/bons-soins-visage.webp", pos: "object-[72%_50%]" },
  { key: "body", href: "/categories/body-care", img: "/media/2024/06/bons-soins-corps.webp", pos: "object-[62%_50%]" },
  { key: "rituals", href: "/rituals", img: "/media/2024/06/bons-soins-rituel.webp", pos: "object-[30%_50%]" },
  { key: "concerns", href: "/categories/skincare-solutions", img: "/media/2024/06/bons-soins-preoccupation.webp", pos: "object-center" },
  { key: "brand", href: "/maison", img: "/media/2024/06/bons-soins-la-marque.webp", pos: "object-[52%_40%]" },
] as const

export default async function GoodSkincare() {
  const t = await getServerT()
  return (
    <section className="section bg-ivory" data-testid="good-skincare">
      <div className="content-container">
        <Reveal className="mb-11 text-center">
          <p className="t-eyebrow mb-4">{t("home.care.eyebrow")}</p>
          <h2 className="t-section-title">{t("home.care.title")}</h2>
        </Reveal>
        <Rail label={t("home.care.title")} itemsClassName="small:gap-x-5">
          {ENTRIES.map((e, i) => (
            <li
              key={e.key}
              className="w-[72vw] shrink-0 snap-start xsmall:w-[44vw] small:w-auto small:min-w-0 small:flex-1"
            >
              <LocalizedClientLink href={e.href} className="group block">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-deep">
                  <Image
                    src={e.img}
                    alt=""
                    fill
                    quality={75}
                    sizes="(max-width: 640px) 72vw, (max-width: 1024px) 44vw, 20vw"
                    className={clx(
                      "object-cover transition-transform duration-900 ease-out group-hover:scale-105",
                      e.pos
                    )}
                  />
                </div>
                <p className="t-label mt-5">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="t-item-title mt-1 transition-colors duration-200 group-hover:text-gold-deep">
                  {t(`home.care.${e.key}`)}
                </h3>
                <p className="t-meta mt-2">{t(`home.care.${e.key}Copy`)}</p>
              </LocalizedClientLink>
            </li>
          ))}
        </Rail>
      </div>
    </section>
  )
}
