import Image from "next/image"

import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { RevealGroup } from "@modules/common/components/reveal"
import { buttonVariants } from "@modules/common/components/ui"

/** La Haute Couture — texte et visuel officiels du site actuel. */
export default async function HauteCoutureBlock() {
  const t = await getServerT()
  return (
    <section className="section bg-ivory" data-testid="haute-couture">
      <div className="content-container">
        <RevealGroup className="grid grid-cols-1 items-center gap-12 small:grid-cols-2 small:gap-16">
          <div className="relative aspect-square w-full overflow-hidden bg-ivory-deep small:order-2">
            <Image
              src="/media/2024/04/haute-couture-soin.webp"
              alt={t("home.hc.alt")}
              fill
              quality={75}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="small:order-1">
            <p className="t-eyebrow mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-gold-soft" aria-hidden="true" />
              Haute Couture
            </p>
            <h2 className="t-section-title">{t("home.hc.title")}</h2>
            <p className="t-body mt-6 max-w-md">{t("home.hc.copy")}</p>
            <LocalizedClientLink
              href="/maison/haute-couture"
              className={buttonVariants({ variant: "secondary", className: "mt-10 max-w-full !whitespace-normal text-center xsmall:!whitespace-nowrap" })}
            >
              {t("home.hc.cta")}
            </LocalizedClientLink>
          </div>
        </RevealGroup>
      </div>
    </section>
  )
}
