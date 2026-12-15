import Image from "next/image"

import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"

import AmbassadorFilm from "./ambassador-film"

/** La maison dans le monde : spas partenaires + ambassadrice (film). */
export default async function MaisonWorld() {
  const t = await getServerT()
  return (
    <section className="section bg-ivory" data-testid="maison-world">
      <div className="content-container">
        <Reveal className="mb-11 text-center">
          <p className="t-eyebrow mb-4">{t("home.world.eyebrow")}</p>
          <h2 className="t-section-title">{t("home.world.title")}</h2>
        </Reveal>
        <RevealGroup className="grid grid-cols-1 gap-12 small:grid-cols-2 small:gap-8">
          <LocalizedClientLink href="/maison/spas" className="group block">
            <div className="relative aspect-video w-full overflow-hidden bg-ivory-deep">
              <Image
                src="/media/2024/04/six-senses-spa.webp"
                alt={t("home.world.spasAlt")}
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-900 ease-out group-hover:scale-105"
              />
            </div>
            <p className="t-eyebrow mt-6">{t("home.world.spasEyebrow")}</p>
            <h3 className="t-block-title mt-2">{t("home.world.spasTitle")}</h3>
            <p className="t-body mt-3 max-w-md">{t("home.world.spasCopy")}</p>
            <span className="t-link mt-5">{t("home.world.spasCta")}</span>
          </LocalizedClientLink>
          <div>
            <AmbassadorFilm />
            <p className="t-eyebrow mt-6">{t("home.world.ambEyebrow")}</p>
            <h3 className="t-block-title mt-2">Jasmine Cammarota</h3>
            <p className="t-body mt-3 max-w-md">{t("home.world.ambCopy")}</p>
          </div>
        </RevealGroup>
      </div>
    </section>
  )
}
