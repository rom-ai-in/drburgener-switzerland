import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getServerT } from "@lib/i18n/server"

/**
 * Services de la maison — les 4 engagements du site actuel (livraison
 * offerte, paiement sécurisé, consultations, échantillons), en tête de
 * pied de page sur TOUTES les pages. Filets fins, icônes au trait.
 */
const ICONS: Record<string, JSX.Element> = {
  delivery: (
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
  ),
  payment: (
    <path d="M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v2" />
  ),
  consultation: (
    <path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />
  ),
  samples: (
    <path d="M4 9h16v11H4zM2 6h20v3H2zM12 6v14M12 6c-2-3-6-3-6 0M12 6c2-3 6-3 6 0" />
  ),
}

const ITEMS = [
  { key: "delivery", href: "/shipping" },
  { key: "payment", href: "/terms" },
  { key: "consultation", href: "/consultation" },
  { key: "samples", href: "/shipping" },
] as const

export default async function HouseServices() {
  const t = await getServerT()
  return (
    <section
      aria-label={t("footer.services.label")}
      className="border-b border-hairline"
      data-testid="house-services"
    >
      <ul className="content-container grid grid-cols-1 gap-y-8 py-12 xsmall:grid-cols-2 xsmall:gap-x-8 small:grid-cols-4 small:py-14">
        {ITEMS.map((item) => (
          <li key={item.key}>
            <LocalizedClientLink href={item.href} className="group flex items-start gap-x-4">
              <svg
                viewBox="0 0 24 24"
                className="mt-0.5 h-6 w-6 shrink-0 text-gold-deep"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {ICONS[item.key]}
              </svg>
              <span className="flex flex-col gap-y-1.5">
                <span className="t-label text-ink transition-colors duration-200 group-hover:text-gold-deep">
                  {t(`footer.services.${item.key}`)}
                </span>
                <span className="t-meta max-w-[30ch]">
                  {t(`footer.services.${item.key}Copy`)}
                </span>
              </span>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
