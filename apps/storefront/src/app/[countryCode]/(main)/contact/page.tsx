import { Metadata } from "next"
import Image from "next/image"

import { CONTACT } from "@lib/contact"
import { retrieveCustomer } from "@lib/data/customer"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Concierge from "@modules/contact/components/concierge"

export const dynamic = "force-dynamic"

// Consultation à la clinique de Lausanne (médiathèque du site actuel)
const ASIDE_IMG = "/media/2024/05/clinique-consultation-notes.webp"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getServerT()
  return {
    title: t("cs.meta.title"),
    description: t("cs.meta.desc"),
  }
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Dr Burgener Switzerland",
  legalName: CONTACT.company,
  email: CONTACT.email,
  telephone: CONTACT.phoneLabel,
  address: {
    "@type": "PostalAddress",
    streetAddress: CONTACT.street,
    postalCode: CONTACT.postalCode,
    addressLocality: CONTACT.city,
    addressCountry: CONTACT.country,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: CONTACT.email,
      telephone: CONTACT.phoneLabel,
      availableLanguage: ["fr", "en", "de", "it"],
    },
  ],
}

const MORE = [
  { key: "consult", href: "/consultation" },
  { key: "clinic", href: "/maison/clinic" },
  { key: "spas", href: "/maison/spas" },
] as const

const HELP = [
  ["orders", "/account/orders"],
  ["shipping", "/shipping"],
  ["returns", "/returns"],
] as const

/**
 * Service client — formulaire guidé (sujet → précisions → coordonnées →
 * relecture), coordonnées de la maison et aide rapide, puis les autres
 * façons de nous rencontrer. `?topic=<sujet>&order=<n°>` pré-remplit.
 */
export default async function ContactPage(props: {
  searchParams: Promise<{ topic?: string; order?: string }>
}) {
  const [t, searchParams, customer] = await Promise.all([
    getServerT(),
    props.searchParams,
    retrieveCustomer().catch(() => null),
  ])

  return (
    <div className="bg-ivory-paper" data-testid="contact-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="content-container page-header">
        <p className="t-eyebrow">{t("cs.eyebrow")}</p>
        <h1 className="t-page-title mt-4">{t("cs.h1")}</h1>
        <p className="t-body mt-5 max-w-2xl">{t("cs.lead")}</p>
      </div>

      <div className="content-container grid grid-cols-1 gap-16 pb-20 small:grid-cols-12 small:gap-x-16 small:pb-28">
        <section className="small:col-span-8" aria-label={t("cs.eyebrow")}>
          <Concierge
            initialTopic={searchParams.topic}
            initialOrder={searchParams.order}
            customer={
              customer
                ? {
                    first_name: customer.first_name,
                    last_name: customer.last_name,
                    email: customer.email,
                    phone: customer.phone,
                  }
                : null
            }
          />
        </section>

        <aside className="small:col-span-4">
          <div className="small:sticky small:top-32">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-deep">
              <Image
                src={ASIDE_IMG}
                alt={t("cs.aside.alt")}
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 30vw"
                className="object-cover"
              />
            </div>

            <h2 className="t-label mt-10">{t("cs.aside.title")}</h2>
            <dl className="mt-5 flex flex-col gap-y-6 border-t border-hairline pt-6">
              <div>
                <dt className="t-meta">{t("cs.aside.phone")}</dt>
                <dd className="mt-1">
                  <a href={CONTACT.phoneHref} className="t-link" dir="ltr">
                    {CONTACT.phoneLabel}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="t-meta">{t("cs.aside.email")}</dt>
                <dd className="mt-1">
                  <a href={`mailto:${CONTACT.email}`} className="t-link normal-case tracking-normal">
                    {CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="t-meta">{t("cs.aside.visit")}</dt>
                <dd className="mt-1.5 text-body leading-relaxed text-ink">
                  {CONTACT.company}
                  <br />
                  {CONTACT.street}
                  <br />
                  {CONTACT.postalCode} {CONTACT.city} · {t("contact.switzerland")}
                </dd>
              </div>
            </dl>
            <p className="t-meta mt-8 border-t border-hairline pt-6">{t("cs.aside.reply")}</p>

            <h2 className="t-label mt-10">{t("cs.aside.help")}</h2>
            <ul className="mt-4 border-t border-hairline">
              {HELP.map(([k, href]) => (
                <li key={k} className="border-b border-hairline">
                  <LocalizedClientLink
                    href={href}
                    className="group flex min-h-[48px] items-center justify-between text-sm text-ink transition-colors duration-200 hover:text-gold-deep"
                  >
                    {t(`cs.aside.${k}`)}
                    <span
                      aria-hidden
                      className="text-ink-muted transition-transform duration-300 ease-luxury group-hover:translate-x-1 rtl:rotate-180"
                    >
                      →
                    </span>
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <section className="section border-t border-hairline bg-ivory">
        <div className="content-container">
          <p className="t-eyebrow">{t("cs.more.eyebrow")}</p>
          <ul className="mt-10 grid grid-cols-1 gap-12 small:grid-cols-3 small:gap-10">
            {MORE.map((m, i) => (
              <li key={m.key} className="border-t border-hairline pt-6">
                <span className="t-label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-item-title mt-4">{t(`cs.more.${m.key}.title`)}</h3>
                <p className="t-body mt-3">{t(`cs.more.${m.key}.body`)}</p>
                <LocalizedClientLink href={m.href} className="t-link mt-5">
                  {t("cs.more.cta")}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
