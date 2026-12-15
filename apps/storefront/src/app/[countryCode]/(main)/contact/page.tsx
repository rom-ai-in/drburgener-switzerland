import { Metadata } from "next"
import Image from "next/image"

import { getServerT } from "@lib/i18n/server"
import ContactForm from "@modules/contact/components/contact-form"

export const dynamic = "force-dynamic"

// Image lifestyle vérifiée dans le catalogue live (Store API drburgener.com).
const CLINIC_IMG =
  "/media/2025/12/My-skin.webp"

export const metadata: Metadata = {
  title: "The Burgener Clinic — B-mediC, Lausanne",
  description:
    "B-mediC aesthetic medicine clinic in Lausanne, founded in 2018 by Dr. Pauline Burgener and Dr. Nicolas Chami. Rue du Midi 12, 1003 Lausanne.",
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalBusiness",
  name: "B-mediC Aesthetic Clinic — Dr Burgener Switzerland",
  image: CLINIC_IMG,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Rue du Midi 12",
    postalCode: "1003",
    addressLocality: "Lausanne",
    addressCountry: "CH",
  },
  telephone: "+41213290305",
  email: "moments@drburgener.com",
  foundingDate: "2018",
  founder: [
    { "@type": "Person", name: "Dr. Pauline Burgener" },
    { "@type": "Person", name: "Dr. Nicolas Chami" },
  ],
}

export default async function ContactPage() {
  const t = await getServerT()
  return (
    <div className="bg-ivory-paper" data-testid="contact-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="content-container page-header">
        <p className="t-eyebrow">
          {t("home.clinic.eyebrow")}
        </p>
        <h1 className="mt-4 t-page-title">
          {t("contact.h1")}
        </h1>
        <p className="mt-5 max-w-2xl t-body">
          {t("contact.copy")}
        </p>
      </section>

      <section className="content-container grid gap-14 pb-16 small:grid-cols-2 small:gap-16 small:pb-24">
        <div>
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-deep">
            <Image
              src={CLINIC_IMG}
              alt={t("contact.alt.clinic")}
              fill
              priority
              quality={75}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <dl className="mt-10 grid grid-cols-1 gap-8 text-sm leading-6 text-ink-soft xsmall:grid-cols-2">
            <div>
              <dt className="t-label">
                {t("contact.address")}
              </dt>
              <dd className="mt-1.5 text-ink">
                Rue du Midi 12
                <br />
                1003 Lausanne
                <br />
                {t("contact.switzerland")}
              </dd>
            </div>
            <div>
              <dt className="t-label">
                {t("contact.telephone")}
              </dt>
              <dd className="mt-1.5">
                <a
                  className="inline-block py-1.5 text-ink underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
                  href="tel:+41213290305"
                >
                  +41 21 329 03 05
                </a>
              </dd>
            </div>
            <div>
              <dt className="t-label">
                {t("contact.email")}
              </dt>
              <dd className="mt-1.5">
                <a
                  className="inline-block py-1.5 text-ink underline-offset-4 transition-colors hover:text-gold-deep hover:underline"
                  href="mailto:moments@drburgener.com"
                >
                  moments@drburgener.com
                </a>
              </dd>
            </div>
            <div>
              <dt className="t-label">
                {t("contact.ordersCare")}
              </dt>
              <dd className="mt-1.5">
                {t("contact.ordersCareBody")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="small:pt-4">
          <h2 className="t-block-title">
            {t("contact.writeToUs")}
          </h2>
          <p className="mt-3 t-body">
            {t("contact.replyTime")}
          </p>
          <ContactForm />
        </div>
      </section>
    </div>
  )
}
