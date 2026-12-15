import LocalizedClientLink from "@modules/common/components/localized-client-link";
import { getServerT } from "@lib/i18n/server";
import { getEditorial } from "@lib/content/editorial";
import HouseServices from "@modules/layout/components/house-services";
import ManageCookiesButton from "@modules/consent/components/manage-cookies-button";
import { CONTACT } from "@lib/contact";

// Curated collection menu — mirrors the header nav, links to /categories/[handle].
// Brand names stay untranslated; descriptive names go through the i18n dictionary.
const COLLECTIONS: { name?: string; nameKey?: string; handle: string }[] = [
  { name: "Time Renew", handle: "time-renew" },
  { nameKey: "nav.link.cleansingLine", handle: "cleansing-line" },
  { nameKey: "nav.link.eyeContourLine", handle: "the-eye-contour-line" },
  { nameKey: "nav.link.hydrating", handle: "luxurious-hydrating-skincare" },
  { nameKey: "nav.link.lifting", handle: "luxurious-lifting-skincare" },
  { nameKey: "nav.link.vitaminC", handle: "luxurious-vitamin-c-radiance-skincare" },
];

const CUSTOMER_CARE = [
  { labelKey: "footer.shipping", href: "/shipping" },
  { labelKey: "footer.returns", href: "/returns" },
  { labelKey: "footer.terms", href: "/terms" },
  { labelKey: "footer.privacy", href: "/privacy" },
  { labelKey: "withdrawal.footerLink", href: "/withdrawal" },
  { labelKey: "legal.footerLink", href: "/legal-notice" },
  { labelKey: "footer.contact", href: "/contact" },
  { labelKey: "footer.search", href: "/search" },
];

// Réseaux officiels (liens du pied de page du site actuel)
const SOCIAL = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/drburgener.switzerland/",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
      </>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/drburgener",
    icon: <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V8.9c0-.2.2-.4.4-.4Z" />,
  },
];

export default async function Footer() {
  const t = await getServerT();
  const { content } = await getEditorial();
  const MAISON = [
    ...Object.entries(content.maison).map(([slug, p]) => ({
      href: `/maison/${slug}`,
      label: p.navLabel || p.title,
    })),
    { href: "/rituals", label: content.labels.rituals },
    { href: "/consultation", label: content.consultation.eyebrow },
    { href: "/journal", label: content.labels.journal },
  ];

  return (
    <footer className="w-full border-t border-hairline bg-ivory-paper">
      <HouseServices />
      <div className="content-container flex w-full flex-col py-16 xsmall:py-20">
        <div className="flex flex-col gap-y-12 small:flex-row small:items-start small:justify-between">
          {/* Brand */}
          <div className="max-w-sm">
            <LocalizedClientLink
              href="/"
              className="font-display text-3xl font-light text-ink transition-colors hover:text-gold-deep"
            >
              Dr Burgener
            </LocalizedClientLink>
            <p className="mt-2 t-label">
              {t("footer.since")}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-ink-soft">
              {t("footer.brand")}
            </p>
            <address className="mt-8 flex flex-col gap-y-1 not-italic">
              <span className="t-label text-ink">{CONTACT.company}</span>
              <span className="t-meta">
                {CONTACT.street}, {CONTACT.postalCode} {CONTACT.city}
              </span>
              <a href={`mailto:${CONTACT.email}`} className="t-meta inline-flex min-h-[32px] items-center transition-colors hover:text-gold-deep">
                {CONTACT.email}
              </a>
              <a href={CONTACT.phoneHref} className="t-meta inline-flex min-h-[32px] items-center transition-colors hover:text-gold-deep">
                {CONTACT.phoneLabel}
              </a>
            </address>
            <ul className="mt-6 flex items-center gap-x-2" aria-label={t("footer.follow")}>
              {SOCIAL.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.name} — ${t("footer.follow")}`}
                    className="-ml-2.5 flex h-11 w-11 items-center justify-center text-ink-soft transition-colors duration-200 hover:text-gold-deep"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {s.icon}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-x-10 gap-y-10 small:grid-cols-3 small:gap-x-16 large:gap-x-20">
            <div className="flex flex-col gap-y-3">
              <span className="t-eyebrow">
                {t("footer.collections")}
              </span>
              <ul
                className="flex flex-col gap-y-1"
                data-testid="footer-collections"
              >
                {COLLECTIONS.map((c) => (
                  <li key={c.handle}>
                    <LocalizedClientLink
                      className="inline-block py-1.5 text-sm text-ink-soft transition-colors hover:text-gold-deep"
                      href={`/categories/${c.handle}`}
                      data-testid="footer-category-link"
                    >
                      {c.name ?? t(c.nameKey!)}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-y-3">
              <span className="t-eyebrow">{content.labels.maison}</span>
              <ul className="flex flex-col gap-y-1" data-testid="footer-maison">
                {MAISON.map((l) => (
                  <li key={l.href}>
                    <LocalizedClientLink
                      className="inline-block py-1.5 text-sm text-ink-soft transition-colors hover:text-gold-deep"
                      href={l.href}
                    >
                      {l.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-y-3">
              <span className="t-eyebrow">
                {t("footer.customerCare")}
              </span>
              <ul className="flex flex-col gap-y-1">
                {CUSTOMER_CARE.map((l) => (
                  <li key={l.href}>
                    <LocalizedClientLink
                      className="inline-block py-1.5 text-sm text-ink-soft transition-colors hover:text-gold-deep"
                      href={l.href}
                    >
                      {t(l.labelKey)}
                    </LocalizedClientLink>
                  </li>
                ))}
                <li>
                  <ManageCookiesButton className="inline-block py-1.5 text-start text-sm text-ink-soft transition-colors hover:text-gold-deep" />
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex w-full flex-col gap-y-3 border-t border-hairline pt-6 text-ink-muted xsmall:flex-row xsmall:items-center xsmall:justify-between">
          <span className="text-xs">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <span className="text-2xs uppercase tracking-caps-lg">
            {t("footer.tagline")}
          </span>
        </div>
      </div>
    </footer>
  );
}
