import { Metadata } from "next"
import Image from "next/image"

import { getServerT } from "@lib/i18n/server"
import ContactForm from "@modules/contact/components/contact-form"

export const dynamic = "force-dynamic"

// Image lifestyle vérifiée dans le catalogue live (Store API drburgener.com).
const CLINIC_IMG =
  "https://drburgener.com/wp-content/uploads/2025-12-My-skin.jpg"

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
  telephone: "+412****0305",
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

      <section className="mx-auto max-w-[1400px] px-6 pb-12 pt-16 small:px-12 small:pb-16 small:pt-24">
        <p className="text-[10px] uppercase tracking-[0.28em] text-gold-deep">
          {t("home.clinic.eyebrow")}
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-ink small:text-6xl">
          {t("contact.h1")}
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-soft">
          {t("contact.copy")}
        </p>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-14 px-6 pb-24 small:grid-cols-2 small:px-12">
        <div>
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-ivory-deep">
            <Image
              src={CLINIC_IMG}
              alt="The Burgener Clinic — B-mediC, Lausanne"
              fill
              priority
              quality={75}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <dl className="mt-9 space-y-6 text-sm leading-6 text-ink-soft">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.24em] text-gold-deep">
                {t("contact.address")}
              </dt>
              <dd className="mt-1.5 text-ink">
                Rue du Midi 12
                <br />
                1003 Lausanne, Switzerland
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.24em] text-gold-deep">
                {t("contact.telephone")}
              </dt>
              <dd className="mt-1.5">
                <a
                  className="text-ink underline-offset-4 hover:underline"
                  href="tel:+412****0305"
                >
                  +41 21 329 03 05
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.24em] text-gold-deep">
                {t("contact.email")}
              </dt>
              <dd className="mt-1.5">
                <a
                  className="text-ink underline-offset-4 hover:underline"
                  href="mailto:moments@drburgener.com"
                >
                  moments@drburgener.com
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.24em] text-gold-deep">
                {t("contact.ordersCare")}
              </dt>
              <dd className="mt-1.5">
                {t("contact.ordersCareBody")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="small:pt-4">
          <h2 className="font-display text-3xl text-ink">
            {t("contact.writeToUs")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-ink-soft">
            {t("contact.replyTime")}
          </p>
          <ContactForm />
        </div>
      </section>
    </div>
  )
}
