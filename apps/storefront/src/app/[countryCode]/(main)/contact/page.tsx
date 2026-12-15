import { Metadata } from "next"
import Image from "next/image"

import { CONTACT } from "@lib/contact"
import { retrieveCustomer } from "@lib/data/customer"
import { getServerT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Concierge from "@modules/contact/components/concierge"

export const dynamic = "force-dynamic"

// Conseillère Dr Burgener au téléphone (médiathèque du site actuel)
const ASIDE_IMG = "/media/2024/06/bons-soins-la-marque.webp"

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
  { title: "cs.more.consult.title", body: "cs.more.consult.body", href: "/consultation" },
  { title: "cs.topic.haute-couture", body: "cs.topic.haute-couture.desc", href: "/maison/haute-couture" },
  { title: "cs.more.spas.title", body: "cs.more.spas.body", href: "/maison/spas" },
] as const

const HELP = [
  ["orders", "/account/orders"],
  ["shipping", "/shipping"],
  ["returns", "/returns"],
] as const

/**
 * Service client Dr Burgener — trois façons de nous joindre (écrire,
 * appeler, e-mail), formulaire guidé (sujet → message → coordonnées),
 * aide rapide. `?topic=<sujet>&order=<n°>` pré-remplit le formulaire.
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

        <ul className="mt-12 grid grid-cols-1 gap-px border border-hairline bg-hairline small:grid-cols-3">
          <li className="flex flex-col bg-ivory-paper p-6 small:p-8">
            <span className="t-label tabular-nums">01</span>
            <h2 className="t-item-title mt-4">{t("cs.ch.write.title")}</h2>
            <p className="t-meta mt-2 leading-relaxed">{t("cs.ch.write.body")}</p>
            <a href="#contact-form" className="t-link mt-auto self-start pt-5">
              {t("cs.ch.write.cta")}
            </a>
          </li>
          <li className="flex flex-col bg-ivory-paper p-6 small:p-8">
            <span className="t-label tabular-nums">02</span>
            <h2 className="t-item-title mt-4">{t("cs.ch.call.title")}</h2>
            <p className="t-meta mt-2 leading-relaxed">{t("cs.ch.call.body")}</p>
            <a href={CONTACT.phoneHref} className="t-link mt-auto self-start pt-5" dir="ltr">
              {CONTACT.phoneLabel}
            </a>
          </li>
          <li className="flex flex-col bg-ivory-paper p-6 small:p-8">
            <span className="t-label tabular-nums">03</span>
            <h2 className="t-item-title mt-4">{t("cs.aside.email")}</h2>
            <p className="t-meta mt-2 leading-relaxed">{t("cs.ch.email.body")}</p>
            <a
              href={`mailto:${CONTACT.email}`}
              className="t-link mt-auto self-start pt-5 normal-case tracking-normal"
            >
              {CONTACT.email}
            </a>
          </li>
        </ul>
      </div>

      <div className="content-container grid grid-cols-1 gap-16 pb-20 small:grid-cols-12 small:gap-x-16 small:pb-28">
        <section id="contact-form" className="scroll-mt-32 small:col-span-8" aria-label={t("cs.ch.write.title")}>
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

            <p className="t-body mt-8">{t("cs.aside.reply")}</p>
            <dl className="mt-8 border-t border-hairline pt-6">
              <dt className="t-label">{t("contact.address")}</dt>
              <dd className="mt-2 text-body leading-relaxed text-ink">
                Dr Burgener Switzerland
                <br />
                {CONTACT.company}
                <br />
                {CONTACT.street}
                <br />
                {CONTACT.postalCode} {CONTACT.city} · {t("contact.switzerland")}
              </dd>
            </dl>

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
              <li key={m.href} className="border-t border-hairline pt-6">
                <span className="t-label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-item-title mt-4">{t(m.title)}</h3>
                <p className="t-body mt-3">{t(m.body)}</p>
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
