"use client"

import { CONTACT } from "@lib/contact"
import { useT } from "@lib/i18n"
import { clx } from "@modules/common/components/ui"

/**
 * WhatsApp : numéro au format international, chiffres seuls (wa.me/<digits>).
 * ⚠️ À CONFIRMER par la Maison : en l'absence de NEXT_PUBLIC_WHATSAPP_NUMBER,
 * on reprend le numéro du standard (CONTACT.phoneHref) — rien ne garantit
 * qu'il soit relié à un compte WhatsApp Business.
 */
const WHATSAPP_DIGITS = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || CONTACT.phoneHref
).replace(/\D/g, "")

export const ADVISOR_LINKS = {
  phone: CONTACT.phoneHref,
  whatsapp: `https://wa.me/${WHATSAPP_DIGITS}`,
  email: `mailto:${CONTACT.email}`,
} as const

const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.2,
  "aria-hidden": true,
} as const

const PhoneIcon = () => (
  <svg {...iconProps}>
    <path
      d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z"
      strokeLinejoin="round"
    />
  </svg>
)

const WhatsAppIcon = () => (
  <svg {...iconProps}>
    <path
      d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20Z"
      strokeLinejoin="round"
    />
    <path
      d="M9.2 8.6c.2-.4.5-.4.7-.4h.5c.2 0 .3.1.4.3l.6 1.4c.1.2 0 .4-.1.5l-.4.5c.5.9 1.3 1.7 2.3 2.2l.5-.5c.1-.1.3-.2.5-.1l1.4.6c.2.1.3.2.3.4v.5c0 .3-.2.6-.5.7-.6.3-1.5.4-2.9-.3a7.6 7.6 0 0 1-3.6-3.7c-.4-1-.2-1.7 0-2.1Z"
      strokeLinejoin="round"
    />
  </svg>
)

const MailIcon = () => (
  <svg {...iconProps}>
    <rect x="3.5" y="5.5" width="17" height="13" />
    <path d="m4 6.5 8 6 8-6" strokeLinejoin="round" />
  </svg>
)

type AdvisorContactProps = {
  /** compact = rangée en ligne (fiche produit, mini-panier) ; panel = encadré (panier, checkout) */
  variant?: "compact" | "panel"
  className?: string
}

/**
 * « Besoin d'aide ? Contactez un conseiller » — téléphone, WhatsApp, e-mail.
 * Composant client (useT) importable depuis des composants serveur :
 *   import AdvisorContact from "@modules/common/components/advisor-contact"
 * Aucun horaire affiché : la Maison n'en publie pas.
 */
const AdvisorContact = ({ variant = "panel", className }: AdvisorContactProps) => {
  const t = useT()

  const links = [
    {
      key: "phone",
      href: ADVISOR_LINKS.phone,
      label: t("advisor.call"),
      value: CONTACT.phoneLabel,
      icon: <PhoneIcon />,
      external: false,
    },
    {
      key: "whatsapp",
      href: ADVISOR_LINKS.whatsapp,
      label: t("advisor.whatsapp"),
      value: t("advisor.whatsappValue"),
      icon: <WhatsAppIcon />,
      external: true,
    },
    {
      key: "email",
      href: ADVISOR_LINKS.email,
      label: t("advisor.email"),
      value: CONTACT.email,
      icon: <MailIcon />,
      external: false,
    },
  ]

  if (variant === "compact") {
    return (
      <div
        className={clx("flex flex-wrap items-center gap-x-5 gap-y-1", className)}
        data-testid="advisor-contact"
      >
        <span className="t-meta text-ink-soft">{t("advisor.needHelp")}</span>
        <ul className="flex flex-wrap items-center gap-x-4">
          {links.map((link) => (
            <li key={link.key}>
              <a
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="inline-flex min-h-[32px] items-center gap-x-1.5 text-2xs font-medium uppercase tracking-caps-sm text-ink transition-colors duration-200 hover:text-gold-deep"
                aria-label={`${link.label} — ${link.value}`}
                data-testid={`advisor-${link.key}`}
              >
                {link.icon}
                <span>{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <section
      className={clx("border border-hairline bg-ivory-paper p-6", className)}
      aria-labelledby="advisor-contact-title"
      data-testid="advisor-contact"
    >
      <p className="t-eyebrow">{t("advisor.needHelp")}</p>
      <h2 id="advisor-contact-title" className="mt-3 t-block-title">
        {t("advisor.title")}
      </h2>
      <p className="mt-2 t-meta">{t("advisor.copy")}</p>
      <ul className="-mb-3 mt-5 flex flex-col border-t border-hairline">
        {links.map((link) => (
          <li key={link.key} className="border-b border-hairline last:border-b-0">
            <a
              href={link.href}
              {...(link.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="group flex min-h-[48px] items-center gap-x-4 py-3 text-ink transition-colors duration-200 hover:text-gold-deep"
              data-testid={`advisor-${link.key}`}
            >
              <span className="shrink-0 text-ink-soft group-hover:text-gold-deep">
                {link.icon}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-2xs font-medium uppercase tracking-caps-sm">
                  {link.label}
                </span>
                <span className="mt-0.5 truncate text-meta text-ink-soft" dir="ltr">
                  {link.value}
                </span>
              </span>
              <span aria-hidden className="text-ink-muted rtl:rotate-180">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default AdvisorContact
