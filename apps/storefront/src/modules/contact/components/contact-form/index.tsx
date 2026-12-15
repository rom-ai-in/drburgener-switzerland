"use client"

import { useState, type FormEvent } from "react"

import { useT } from "@lib/i18n"
import { buttonVariants } from "@modules/common/components/ui"

// même grammaire que la primitive Input : libellé capitales + filet bas
const inputCls =
  "w-full resize-y border-b border-hairline bg-transparent py-2.5 text-body text-ink outline-none transition-colors duration-200 placeholder:text-ink-muted/60 focus:border-gold-soft"

const labelCls = "t-label mb-1.5 block"

export default function ContactForm() {
  const t = useT()
  const [sent, setSent] = useState(false)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = String(f.get("name") ?? "")
    const email = String(f.get("email") ?? "")
    const message = String(f.get("message") ?? "")
    const subject = encodeURIComponent(`Website contact — ${name}`)
    const body = encodeURIComponent(`${message}\n\n—\n${name}\n${email}`)
    window.location.href = `mailto:moments@drburgener.com?subject=${subject}&body=${body}`
    setSent(true)
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-y-7" data-testid="contact-form">
      <div>
        <label htmlFor="cf-name" className={labelCls}>
          {t("contact.name")}
        </label>
        <input id="cf-name" name="name" required className={inputCls} placeholder={t("contact.yourName")} />
      </div>
      <div>
        <label htmlFor="cf-email" className={labelCls}>
          {t("contact.email")}
        </label>
        <input
          id="cf-email"
          name="email"
          type="email"
          required
          className={inputCls}
          placeholder={t("contact.emailPlaceholder")}
        />
      </div>
      <div>
        <label htmlFor="cf-message" className={labelCls}>
          {t("contact.message")}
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
      <button
        type="submit"
        className={buttonVariants({ className: "self-start" })}
      >
        {t("contact.send")}
      </button>
      {sent && (
        <p className="t-meta" data-testid="contact-form-sent">
          {t("contact.sentNote")}
        </p>
      )}
    </form>
  )
}
