"use client"

import { useState, type FormEvent } from "react"

import { useT } from "@lib/i18n"

const inputCls =
  "w-full border-b border-hairline bg-transparent py-3 text-sm text-ink placeholder:text-ink-muted/60 transition-colors duration-300 focus:border-gold-deep focus:outline-none"

const labelCls =
  "mb-1 block text-[10px] uppercase tracking-[0.24em] text-ink-muted"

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
    <form onSubmit={onSubmit} className="mt-7 space-y-6" data-testid="contact-form">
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
          placeholder="you@example.com"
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
        className="cursor-pointer bg-ink px-9 py-3.5 text-[10px] uppercase tracking-[0.28em] text-ivory transition-colors duration-300 hover:bg-gold-deep"
      >
        {t("contact.send")}
      </button>
      {sent && (
        <p className="text-xs leading-5 text-ink-muted" data-testid="contact-form-sent">
          {t("contact.sentNote")}
        </p>
      )}
    </form>
  )
}
