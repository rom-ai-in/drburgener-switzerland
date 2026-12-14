import LocalizedClientLink from "@modules/common/components/localized-client-link";
import { getServerT } from "@lib/i18n/server";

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
  { labelKey: "footer.contact", href: "/contact" },
  { labelKey: "footer.search", href: "/search" },
];

export default async function Footer() {
  const t = await getServerT();

  return (
    <footer className="w-full border-t border-hairline bg-ivory-paper">
      <div className="content-container flex w-full flex-col py-16 sm:py-20">
        <div className="flex flex-col gap-y-12 small:flex-row small:items-start small:justify-between">
          {/* Brand */}
          <div className="max-w-sm">
            <LocalizedClientLink
              href="/"
              className="font-display text-3xl font-light text-ink transition-colors hover:text-gold-deep"
            >
              Dr Burgener
            </LocalizedClientLink>
            <p className="mt-2 text-[0.7rem] uppercase tracking-[0.28em] text-ink-muted">
              {t("footer.since")}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-ink-soft">
              {t("footer.brand")}
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-x-10 gap-y-10 md:gap-x-20">
            <div className="flex flex-col gap-y-3">
              <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
                {t("footer.collections")}
              </span>
              <ul
                className="flex flex-col gap-y-2.5"
                data-testid="footer-collections"
              >
                {COLLECTIONS.map((c) => (
                  <li key={c.handle}>
                    <LocalizedClientLink
                      className="text-sm text-ink-soft transition-colors hover:text-gold-deep"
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
              <span className="text-[0.7rem] font-medium uppercase tracking-[0.24em] text-gold-deep">
                {t("footer.customerCare")}
              </span>
              <ul className="flex flex-col gap-y-2.5">
                {CUSTOMER_CARE.map((l) => (
                  <li key={l.href}>
                    <LocalizedClientLink
                      className="text-sm text-ink-soft transition-colors hover:text-gold-deep"
                      href={l.href}
                    >
                      {t(l.labelKey)}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex w-full flex-col gap-y-3 border-t border-hairline pt-6 text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <span className="text-[0.7rem] uppercase tracking-[0.24em]">
            {t("footer.tagline")}
          </span>
        </div>
      </div>
    </footer>
  );
}
