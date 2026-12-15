import { getServerT } from "@lib/i18n/server"
import Rail from "@modules/common/components/rail"
import { Reveal } from "@modules/common/components/reveal"

import FilmCard from "./film-card"

// Films de cabine publiés sur le site actuel (4K vertical). Plages retenues
// SANS texte incrusté (vérifiées seconde par seconde), recadrées 4:5 en
// 720×900, muettes : 1–2 Mo, chargées seulement à l'affichage.
const FILMS = [
  { key: "royal", file: "royal-mask", href: "/products/the-royal-jelly-mask", name: "Royal Mask", cta: "home.films.cta" },
  { key: "alpine", file: "alpine-purity", href: "/products/the-alpine-purity-mask", name: "Alpine Purity Mask", cta: "home.films.cta" },
  { key: "hydra", file: "hydra-filler", href: "/products/hydra-filler-face-mask", name: "Hydra-Filler Face Mask", cta: "home.films.cta" },
  { key: "men", file: "men-facial", href: "/consultation", name: "Men’s Skin Express Facial", cta: "home.clinic.cta" },
] as const

export default async function TreatmentFilms() {
  const t = await getServerT()
  return (
    <section className="section bg-ivory-deep" data-testid="treatment-films">
      <div className="content-container">
        <Reveal className="mx-auto mb-11 max-w-2xl text-center">
          <p className="t-eyebrow mb-4">{t("home.films.eyebrow")}</p>
          <h2 className="t-section-title">{t("home.films.title")}</h2>
          <p className="t-body mx-auto mt-5 max-w-lg">{t("home.films.copy")}</p>
        </Reveal>
        <Rail label={t("home.films.title")} itemsClassName="small:gap-x-5">
          {FILMS.map((f) => (
            <li
              key={f.key}
              className="w-[64vw] shrink-0 snap-start xsmall:w-[40vw] small:w-auto small:min-w-0 small:flex-1"
            >
              <FilmCard
                src={`/media/films/${f.file}.mp4`}
                poster={`/media/films/${f.file}.webp`}
                href={f.href}
                name={f.name}
                caption={t(`home.films.${f.key}`)}
                cta={t(f.cta)}
              />
            </li>
          ))}
        </Rail>
      </div>
    </section>
  )
}
