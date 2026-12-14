import { getServerT } from "@lib/i18n/server"
import { Reveal, RevealGroup } from "@modules/common/components/reveal"

// Le rituel de la maison — quatre gestes, icônes thin-stroke or,
// numérotation serifgold, sépareurs hairline. Façon editoriale Louis Vuitton.
const STEPS = [
  { n: "01", icon: "drop", key: "pdp.ritual.step1" },
  { n: "02", icon: "sparkle", key: "pdp.ritual.step2" },
  { n: "03", icon: "leaf", key: "pdp.ritual.step3" },
  { n: "04", icon: "sun", key: "pdp.ritual.step4" },
] as const

type IconName = (typeof STEPS)[number]["icon"]

function RitualIcon({ name }: { name: IconName }) {
  const common = {
    className: "h-7 w-7 text-gold-deep",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  }
  switch (name) {
    case "drop":
      // goutte — purification.
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5c3.4 4.3 5.8 7.4 5.8 10.4a5.8 5.8 0 1 1-11.6 0c0-3 2.4-6.1 5.8-10.4z" />
          <path strokeLinecap="round" d="M9.4 13.8a2.8 2.8 0 0 0 2 2.6" opacity="0.6" />
        </svg>
      )
    case "sparkle":
      // étincelle — actifs concentrés.
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5l1.7 5.8 5.8 1.7-5.8 1.7L12 18.5l-1.7-5.8-5.8-1.7 5.8-1.7L12 3.5z" />
          <path strokeLinecap="round" d="M18.8 3.8l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3z" opacity="0.6" />
        </svg>
      )
    case "leaf":
      // feuille — nutrition.
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14z" />
          <path strokeLinecap="round" d="M5 19c3.2-3.2 6.4-5.4 9.6-6.8" opacity="0.6" />
        </svg>
      )
    case "sun":
      // soleil — protection.
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4.2" />
          <path strokeLinecap="round" d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" />
        </svg>
      )
  }
}

export default async function ProductRitual() {
  const t = await getServerT()

  return (
    <section
      className="border-y border-hairline bg-ivory-paper"
      data-testid="product-ritual"
    >
      <div className="content-container py-16 small:py-24">
        {/* En-tête éditorial */}
        <Reveal className="flex flex-col gap-y-5 small:flex-row small:items-end small:justify-between small:gap-x-16">
          <div>
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold-deep">
              {t("nav.side.maison")} · Savoir-faire
            </p>
            <h2
              className="mt-3 font-display text-[2.1rem] font-light leading-tight text-ink small:text-[2.6rem]"
              data-testid="ritual-title"
            >
              {t("pdp.ritual.title")}
            </h2>
          </div>
          <p
            className="max-w-[46ch] text-[0.85rem] leading-6 text-ink-soft small:pb-1.5 small:text-right"
            data-testid="ritual-copy"
          >
            {t("pdp.ritual.copy")}
          </p>
        </Reveal>

        <div className="mt-10 h-px w-full bg-hairline" aria-hidden="true" />

        {/* Quatre gestes — numéros serif or + icônes + séparateurs hairline */}
        <RevealGroup
          as="ol"
          className="grid grid-cols-1 gap-y-12 small:grid-cols-2 medium:grid-cols-4 medium:gap-y-0"
        >
          {STEPS.map((step, i) => (
            <li
              key={step.n}
              className={
                i > 0
                  ? "medium:border-l medium:border-hairline medium:px-9"
                  : "medium:pr-9"
              }
            >
              <div className="flex items-center gap-4">
                <span
                  className="font-display text-[1.9rem] font-light leading-none text-gold-soft"
                  aria-hidden="true"
                >
                  {step.n}
                </span>
                <RitualIcon name={step.icon} />
              </div>
              <h3
                className="mt-6 font-display text-[1.35rem] font-light text-ink"
                data-testid={`ritual-step-${step.n}-title`}
              >
                {t(`${step.key}.title`)}
              </h3>
              <p className="mt-3 text-[0.82rem] leading-6 text-ink-soft">
                {t(`${step.key}.text`)}
              </p>
            </li>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
