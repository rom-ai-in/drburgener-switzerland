"use client"

import { useState, type FormEvent } from "react"

import { CONTACT } from "@lib/contact"
import { useT } from "@lib/i18n"
import { buttonVariants } from "@modules/common/components/ui"

// même grammaire que la primitive Input : libellé capitales + filet bas
const inputCls =
  "w-full resize-y border-b border-hairline bg-transparent py-2.5 text-body text-ink outline-none transition-colors duration-200 placeholder:text-ink-muted/60 focus:border-gold-soft"

const labelCls = "t-label mb-1.5 block"

// créneaux de rappel du formulaire du site actuel
const SLOTS = ["morning", "noon", "afternoon", "evening"] as const

/**
 * Formulaire de contact — mêmes champs que le site actuel (prénom*, nom,
 * téléphone, e-mail*, créneau préféré, message). Envoi par le client
 * e-mail (mailto) tant qu'aucun service d'envoi n'est branché.
 */
export default function ContactForm({ subject: subjectPrefix }: { subject?: string } = {}) {
  const t = useT()
  const [sent, setSent] = useState(false)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k: string) => String(f.get(k) ?? "").trim()
    const name = [get("first_name"), get("last_name")].filter(Boolean).join(" ")
    const slot = get("slot")
    const lines = [
      get("message"),
      "",
      "—",
      name,
      get("email"),
      get("phone"),
      slot ? `${t("contact.slot")} : ${t(`contact.slot.${slot}`)}` : "",
    ].filter((l, i) => l !== "" || i < 2)
    const subject = encodeURIComponent(`${subjectPrefix ?? "Website contact"} — ${name}`)
    const body = encodeURIComponent(lines.join("\n"))
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid grid-cols-1 gap-x-6 gap-y-7 small:grid-cols-2" data-testid="contact-form">
      <div>
        <label htmlFor="cf-first" className={labelCls}>
          {t("account.register.firstName")} *
        </label>
        <input id="cf-first" name="first_name" required autoComplete="given-name" className={inputCls} />
      </div>
      <div>
        <label htmlFor="cf-last" className={labelCls}>
          {t("account.register.lastName")}
        </label>
        <input id="cf-last" name="last_name" autoComplete="family-name" className={inputCls} />
      </div>
      <div>
        <label htmlFor="cf-email" className={labelCls}>
          {t("contact.email")} *
        </label>
        <input
          id="cf-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputCls}
          placeholder={t("contact.emailPlaceholder")}
        />
      </div>
      <div>
        <label htmlFor="cf-phone" className={labelCls}>
          {t("account.register.phone")}
        </label>
        <input id="cf-phone" name="phone" type="tel" autoComplete="tel" className={inputCls} />
      </div>
      <fieldset className="small:col-span-2">
        <legend className={labelCls}>{t("contact.slot")}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SLOTS.map((s) => (
            <label key={s} className="cursor-pointer">
              <input type="radio" name="slot" value={s} className="peer sr-only" />
              <span className="flex min-h-[44px] items-center border border-hairline px-4 text-xs uppercase tracking-caps text-ink-soft transition-colors duration-200 hover:border-gold-deep peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:ring-1 peer-focus-visible:ring-gold-deep">
                {t(`contact.slot.${s}`)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="small:col-span-2">
        <label htmlFor="cf-message" className={labelCls}>
          {t("contact.message")} *
        </label>
        <textarea
          id="cf-message"
          name="message"
          required
          rows={5}
          className={inputCls}
          placeholder={t("contact.messagePlaceholder")}
        />
      </div>
      <div className="flex flex-col items-start gap-y-4 small:col-span-2">
        <button type="submit" className={buttonVariants()}>
          {t("contact.send")}
        </button>
        {sent && (
          <p className="t-meta" role="status" data-testid="contact-form-sent">
            {t("contact.sentNote")}
          </p>
        )}
      </div>
    </form>
  )
}
