"use client"

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { CONTACT } from "@lib/contact"
import { submitContactRequest } from "@lib/data/contact"
import { useT } from "@lib/i18n"
import {
  CONTACT_SLOTS,
  CONTACT_TOPICS,
  TOPIC_FIELDS,
  isContactTopic,
  type ContactPayload,
  type ContactTopic,
  type TopicField,
} from "@lib/util/contact-topics"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { buttonVariants } from "@modules/common/components/ui"
import PrivacyLink from "@modules/consent/components/privacy-link"

type Details = Record<string, string | string[]>
type Title = "mrs" | "mr" | "none"

type Draft = {
  topic?: ContactTopic
  details: Details
  message: string
  title?: Title
  first_name: string
  last_name: string
  email: string
  phone: string
  contact_method: "email" | "phone"
  slot?: (typeof CONTACT_SLOTS)[number]
  consent: boolean
}

export type ConciergeCustomer = {
  first_name?: string | null
  last_name?: string | null
  email?: string | null
  phone?: string | null
}

const STEPS = ["topic", "details", "contact", "review"] as const
const DRAFT_KEY = "drb-contact-draft"
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// civilité + nom (« Madame Dupont ») dans les langues où l'usage s'y prête
const TITLE_LOCALES = ["en", "fr", "de", "it", "es", "pt", "ar"]

const inputCls =
  "w-full border-b border-hairline bg-transparent py-2.5 text-body text-ink outline-none transition-colors duration-200 placeholder:text-ink-muted aria-[invalid=true]:border-danger focus:border-ink"
const chipCls =
  "flex min-h-[44px] items-center border border-hairline px-4 py-2 text-sm text-ink-soft transition-colors duration-200 hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:ring-1 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2"

const emptyDraft = (customer?: ConciergeCustomer | null): Draft => ({
  details: {},
  message: "",
  first_name: customer?.first_name ?? "",
  last_name: customer?.last_name ?? "",
  email: customer?.email ?? "",
  phone: customer?.phone ?? "",
  contact_method: "email",
  consent: false,
})

const filled = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v.length > 0 : Boolean(v && v.trim())

/**
 * Formulaire de contact guidé, en quatre temps : le sujet (qui trie la
 * demande), les précisions propres au sujet, les coordonnées, puis la
 * relecture. Brouillon gardé le temps de la visite (sessionStorage),
 * focus porté sur le titre de chaque étape, erreurs reliées aux champs.
 */
export default function Concierge({
  initialTopic,
  initialOrder,
  customer,
  lockTopic = false,
}: {
  initialTopic?: string
  initialOrder?: string
  customer?: ConciergeCustomer | null
  /** sujet imposé (page Haute Couture) : l'étape « sujet » est sautée */
  lockTopic?: boolean
}) {
  const t = useT()
  const uid = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  // étape affichée au dernier rendu : focus/scroll seulement sur un vrai changement
  const shown = useRef<string | null>(null)

  const presetTopic = isContactTopic(initialTopic) ? initialTopic : undefined
  const [step, setStep] = useState(presetTopic ? 1 : 0)
  const [draft, setDraft] = useState<Draft>(() => {
    const d = emptyDraft(customer)
    if (presetTopic) d.topic = presetTopic
    if (initialOrder) d.details = { orderNumber: initialOrder.replace(/^#/, "") }
    return d
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [done, setDone] = useState<{ reference: string; name: string; topic: ContactTopic } | null>(null)
  const [website, setWebsite] = useState("")

  // Brouillon : restauré à l'arrivée (sauf sujet imposé par l'URL), gardé à chaque saisie
  useEffect(() => {
    if (presetTopic) return
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as { draft: Draft; step: number }
      if (saved?.draft) {
        // restauration après hydratation (sessionStorage absent au SSR)
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDraft((d) => ({ ...d, ...saved.draft, consent: false }))
        setStep(Math.min(Math.max(saved.step ?? 0, 0), 2))
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (done) return
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ draft: { ...draft, consent: false }, step }))
    } catch {}
  }, [draft, step, done])

  // Changement d'étape : focus sur le titre et retour en haut du formulaire
  useEffect(() => {
    const key = done ? "done" : String(step)
    if (shown.current === null || shown.current === key) {
      shown.current = key
      return
    }
    shown.current = key
    headingRef.current?.focus({ preventScroll: true })
    // remonte en haut du formulaire seulement s'il est sorti de l'écran
    const root = rootRef.current
    if (!root) return
    const top = root.getBoundingClientRect().top
    const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0
    if (top < header || top > window.innerHeight * 0.6) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollTo({ top: window.scrollY + top - header - 32, behavior: reduce ? "auto" : "smooth" })
    }
  }, [step, done])

  const set = useCallback(<K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }))
    setErrors((e) => {
      if (!e[key as string]) return e
      const { [key as string]: _drop, ...rest } = e
      return rest
    })
  }, [])

  const setDetail = useCallback((id: string, value: string | string[]) => {
    setDraft((d) => ({ ...d, details: { ...d.details, [id]: value } }))
    setErrors((e) => {
      if (!e[`d.${id}`]) return e
      const { [`d.${id}`]: _drop, ...rest } = e
      return rest
    })
  }, [])

  const fields: TopicField[] = draft.topic ? TOPIC_FIELDS[draft.topic] : []

  const validate = (s: number): Record<string, string> => {
    const e: Record<string, string> = {}
    if (s === 1) {
      for (const f of fields) {
        if (f.required && !filled(draft.details[f.id])) {
          e[`d.${f.id}`] = t(f.kind === "single" || f.kind === "multi" ? "cs.err.choose" : "cs.err.required")
        }
      }
      if (draft.message.trim().length < 10) e.message = t("cs.err.message")
    }
    if (s === 2) {
      if (!draft.first_name.trim()) e.first_name = t("cs.err.required")
      if (!draft.last_name.trim()) e.last_name = t("cs.err.required")
      if (!EMAIL_RE.test(draft.email.trim())) e.email = t("cs.err.email")
      if (draft.contact_method === "phone" && draft.phone.replace(/\D/g, "").length < 6) {
        e.phone = t("cs.err.phone")
      }
      if (!draft.consent) e.consent = t("cs.err.consent")
    }
    return e
  }

  const goTo = (target: number) => {
    // on ne peut avancer qu'à travers des étapes valides
    for (let s = 1; s < target; s++) {
      const e = validate(s)
      if (Object.keys(e).length) {
        setErrors(e)
        setStep(s)
        return
      }
    }
    setErrors({})
    setSendError(null)
    setStep(target)
  }

  const next = () => {
    const e = validate(step)
    if (Object.keys(e).length) {
      setErrors(e)
      // focus sur le premier champ en erreur
      requestAnimationFrame(() => {
        const first = rootRef.current?.querySelector<HTMLElement>(
          'input[aria-invalid="true"], textarea[aria-invalid="true"]'
        )
        first?.focus()
      })
      return
    }
    goTo(step + 1)
  }

  const chooseTopic = (topic: ContactTopic) => {
    setDraft((d) => ({
      ...d,
      topic,
      // les précisions d'un autre sujet ne suivent pas
      details: d.topic === topic ? d.details : initialOrder && topic === "order" ? { orderNumber: initialOrder } : {},
    }))
    setErrors({})
    setStep(1)
  }

  const displayName = useMemo(() => {
    const lang = (typeof document !== "undefined" ? document.documentElement.lang : "en").slice(0, 2)
    if (draft.title && draft.title !== "none" && TITLE_LOCALES.includes(lang) && draft.last_name.trim()) {
      return `${t(`cs.f.title.${draft.title}`)} ${draft.last_name.trim()}`
    }
    return [draft.first_name.trim(), draft.last_name.trim()].filter(Boolean).join(" ")
  }, [draft.title, draft.first_name, draft.last_name, t])

  const send = async () => {
    if (!draft.topic) return goTo(0)
    for (const s of [1, 2]) {
      const e = validate(s)
      if (Object.keys(e).length) {
        setErrors(e)
        setStep(s)
        return
      }
    }
    setSending(true)
    setSendError(null)
    const details: Details = {}
    for (const f of fields) {
      const v = draft.details[f.id]
      if (filled(v)) details[f.id] = Array.isArray(v) ? v : String(v).trim()
    }
    const payload: ContactPayload = {
      topic: draft.topic,
      details,
      message: draft.message.trim(),
      title: draft.title,
      first_name: draft.first_name.trim(),
      last_name: draft.last_name.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim() || undefined,
      contact_method: draft.contact_method,
      slot: draft.contact_method === "phone" ? draft.slot : undefined,
      consent: true,
      website: website || undefined,
    }
    const res = await submitContactRequest(payload).catch(() => ({ ok: false as const, error: "send" as const }))
    setSending(false)
    if (res.ok) {
      try {
        sessionStorage.removeItem(DRAFT_KEY)
      } catch {}
      setDone({ reference: res.reference, name: displayName, topic: draft.topic })
    } else {
      setSendError(
        res.error === "rate" ? t("cs.err.rate") : t("cs.err.send", { email: CONTACT.email })
      )
    }
  }

  const restart = () => {
    const d = emptyDraft(customer)
    if (presetTopic) d.topic = presetTopic
    setDone(null)
    setDraft(d)
    setErrors({})
    setStep(presetTopic ? 1 : 0)
  }

  const firstStep = lockTopic ? 1 : 0
  const visibleSteps = STEPS.slice(firstStep)
  const progress = ((step - firstStep + 1) / visibleSteps.length) * 100

  /* ———————————————————————— Confirmation ———————————————————————— */
  if (done) {
    return (
      <div ref={rootRef} data-testid="concierge-done">
        <div className="animate-fade-up py-4 text-center small:py-10" role="status">
          <p className="t-eyebrow">{t("cs.done.eyebrow")}</p>
          <h2 ref={headingRef} tabIndex={-1} className="t-section-title mt-5 focus:outline-none focus-visible:outline-none">
            {t("cs.done.title", { name: done.name })}
          </h2>
          <p className="t-body mx-auto mt-5 max-w-[520px]">
            {t("cs.done.body", { team: t(`cs.team.${done.topic}`) })}
          </p>
          <div className="panel mx-auto mt-10 max-w-[420px]">
            <p className="t-label">{t("cs.done.ref")}</p>
            <p
              className="mt-3 font-display text-title font-light tracking-caps-sm text-ink"
              data-testid="concierge-reference"
            >
              {done.reference}
            </p>
            <p className="t-meta mt-3">{t("cs.done.refHint")}</p>
          </div>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 small:flex-row">
            <LocalizedClientLink
              href="/store"
              className={buttonVariants({ variant: "secondary", size: "large", className: "w-full small:w-auto" })}
            >
              {t("cs.done.shop")}
            </LocalizedClientLink>
            <button type="button" onClick={restart} className="t-link">
              {t("cs.done.again")}
            </button>
          </div>
        </div>
      </div>
    )
  }

  const stepTitle = t(`cs.h.${STEPS[step]}`)
  const errorCount = Object.keys(errors).length

  return (
    <div ref={rootRef} data-testid="concierge">
      {/* ——— Fil des étapes ——— */}
      <nav aria-label={t("cs.stepOf", { n: step - firstStep + 1, total: visibleSteps.length })}>
        <ol className="hidden grid-flow-col gap-6 small:grid" style={{ gridAutoColumns: "1fr" }}>
          {visibleSteps.map((s, i) => {
            const index = i + firstStep
            const state = index === step ? "current" : index < step ? "done" : "todo"
            const label = (
              <>
                <span className="t-label block tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className={`mt-1.5 block text-xs uppercase tracking-caps ${
                    state === "todo" ? "text-ink-muted" : "text-ink"
                  }`}
                >
                  {t(`cs.step.${s}`)}
                </span>
              </>
            )
            return (
              <li key={s}>
                {state === "done" ? (
                  <button
                    type="button"
                    onClick={() => goTo(index)}
                    className="block w-full text-left transition-opacity duration-200 hover:opacity-70"
                  >
                    {label}
                  </button>
                ) : (
                  <div aria-current={state === "current" ? "step" : undefined}>{label}</div>
                )}
              </li>
            )
          })}
        </ol>
        <p className="t-label small:hidden">
          {t("cs.stepOf", { n: step - firstStep + 1, total: visibleSteps.length })}
          <span aria-hidden> — </span>
          <span className="text-ink">{t(`cs.step.${STEPS[step]}`)}</span>
        </p>
      </nav>
      <div
        className="mt-4 h-px w-full bg-hairline"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <div
          className="h-px bg-ink transition-[width] duration-600 ease-luxury"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div key={step} className="animate-fade-up pt-10 small:pt-12">
        <h2 ref={headingRef} tabIndex={-1} className="t-block-title focus:outline-none focus-visible:outline-none">
          {stepTitle}
        </h2>

        {errorCount > 0 && (
          <p className="mt-4 text-meta text-danger" role="alert">
            {t("cs.err.summary")}
          </p>
        )}

        {/* ——— 1. Sujet ——— */}
        {step === 0 && (
          <ul
            className="mt-8 grid grid-cols-1 gap-px border border-hairline bg-hairline xsmall:grid-cols-2"
            data-testid="concierge-topics"
          >
            {CONTACT_TOPICS.map((topic, i) => {
              const selected = draft.topic === topic
              return (
                <li key={topic} className="flex">
                  <button
                    type="button"
                    onClick={() => chooseTopic(topic)}
                    aria-pressed={selected}
                    data-testid={`concierge-topic-${topic}`}
                    className={`group flex w-full flex-col items-start p-6 text-left transition-colors duration-300 small:p-7 ${
                      selected ? "bg-ivory-deep" : "bg-ivory-paper hover:bg-ivory"
                    }`}
                  >
                    <span className="flex w-full items-baseline justify-between gap-4">
                      <span className="t-label tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <span
                        aria-hidden
                        className="text-ink-muted transition-transform duration-300 ease-luxury group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                      >
                        →
                      </span>
                    </span>
                    <span className="t-item-title mt-4">{t(`cs.topic.${topic}`)}</span>
                    <span className="t-meta mt-2 leading-relaxed">{t(`cs.topic.${topic}.desc`)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {/* ——— 2. Précisions ——— */}
        {step === 1 && draft.topic && (
          <div className="mt-8 flex flex-col gap-y-10">
            {!lockTopic && (
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 border-y border-hairline py-4">
                <span className="t-label">{t("cs.sum.request")}</span>
                <span className="text-body text-ink">{t(`cs.topic.${draft.topic}`)}</span>
                <button type="button" onClick={() => goTo(0)} className="t-action ms-auto">
                  {t("cs.edit")}
                </button>
              </p>
            )}
            {fields.map((f) => (
              <DetailField
                key={`${draft.topic}-${f.id}`}
                uid={uid}
                field={f}
                value={draft.details[f.id]}
                error={errors[`d.${f.id}`]}
                onChange={(v) => setDetail(f.id, v)}
              />
            ))}
            <Field
              id={`${uid}-message`}
              label={t("cs.f.message")}
              required
              error={errors.message}
            >
              {(a) => (
                <textarea
                  {...a}
                  rows={6}
                  value={draft.message}
                  onChange={(e) => set("message", e.target.value)}
                  placeholder={t(`cs.msg.${draft.topic}`)}
                  className={`${inputCls} resize-y`}
                  data-testid="concierge-message"
                />
              )}
            </Field>
          </div>
        )}

        {/* ——— 3. Coordonnées ——— */}
        {step === 2 && (
          <div className="mt-8">
            {customer?.email && (
              <p className="t-meta mb-8">
                {t("cs.welcome", { name: customer.first_name || customer.email })}
              </p>
            )}
            <div className="grid grid-cols-1 gap-x-6 gap-y-9 small:grid-cols-2">
              <Choice
                className="small:col-span-2"
                legend={t("cs.f.title")}
                optional
                name={`${uid}-title`}
                type="radio"
                options={(["mrs", "mr", "none"] as const).map((v) => ({ value: v, label: t(`cs.f.title.${v}`) }))}
                value={draft.title ? [draft.title] : []}
                onChange={(v) => set("title", (v[0] as Title) || undefined)}
              />
              <Field id={`${uid}-first`} label={t("account.register.firstName")} required error={errors.first_name}>
                {(a) => (
                  <input
                    {...a}
                    autoComplete="given-name"
                    value={draft.first_name}
                    onChange={(e) => set("first_name", e.target.value)}
                    className={inputCls}
                  />
                )}
              </Field>
              <Field id={`${uid}-last`} label={t("account.register.lastName")} required error={errors.last_name}>
                {(a) => (
                  <input
                    {...a}
                    autoComplete="family-name"
                    value={draft.last_name}
                    onChange={(e) => set("last_name", e.target.value)}
                    className={inputCls}
                  />
                )}
              </Field>
              <Field id={`${uid}-email`} label={t("contact.email")} required error={errors.email}>
                {(a) => (
                  <input
                    {...a}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={draft.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder={t("contact.emailPlaceholder")}
                    className={inputCls}
                  />
                )}
              </Field>
              <Field
                id={`${uid}-phone`}
                label={t("account.register.phone")}
                required={draft.contact_method === "phone"}
                optional={draft.contact_method !== "phone"}
                error={errors.phone}
              >
                {(a) => (
                  <input
                    {...a}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={draft.phone}
                    onChange={(e) => set("phone", e.target.value)}
                    className={inputCls}
                  />
                )}
              </Field>
              <Choice
                className="small:col-span-2"
                legend={t("cs.f.method")}
                name={`${uid}-method`}
                type="radio"
                options={(["email", "phone"] as const).map((v) => ({ value: v, label: t(`cs.f.method.${v}`) }))}
                value={[draft.contact_method]}
                onChange={(v) => set("contact_method", (v[0] as "email" | "phone") || "email")}
              />
              {draft.contact_method === "phone" && (
                <Choice
                  className="animate-fade-up small:col-span-2"
                  legend={t("contact.slot")}
                  optional
                  name={`${uid}-slot`}
                  type="radio"
                  options={CONTACT_SLOTS.map((v) => ({ value: v, label: t(`contact.slot.${v}`) }))}
                  value={draft.slot ? [draft.slot] : []}
                  onChange={(v) => set("slot", (v[0] as Draft["slot"]) || undefined)}
                />
              )}
              <div className="small:col-span-2">
                <label className="flex cursor-pointer items-start gap-x-4">
                  <input
                    type="checkbox"
                    checked={draft.consent}
                    onChange={(e) => set("consent", e.target.checked)}
                    aria-invalid={errors.consent ? true : undefined}
                    aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
                    className="mt-1 h-4 w-4 shrink-0 accent-ink"
                    data-testid="concierge-consent"
                  />
                  <span className="t-body">{t("cs.consent")}</span>
                </label>
                <PrivacyLink className="t-link ms-8 mt-2" />
                {errors.consent && (
                  <p id={`${uid}-consent-err`} className="ms-8 mt-2 text-meta text-danger">
                    {errors.consent}
                  </p>
                )}
              </div>
              {/* champ piège : invisible pour les visiteurs, rempli par les robots */}
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ——— 4. Relecture ——— */}
        {step === 3 && draft.topic && (
          <div className="mt-8">
            <dl className="divide-y divide-hairline border-y border-hairline">
              <Summary label={t("cs.sum.request")} onEdit={lockTopic ? undefined : () => goTo(0)} editLabel={t("cs.edit")}>
                {t(`cs.topic.${draft.topic}`)}
              </Summary>
              {fields.some((f) => filled(draft.details[f.id])) && (
                <Summary label={t("cs.sum.details")} onEdit={() => goTo(1)} editLabel={t("cs.edit")}>
                  <ul className="flex flex-col gap-y-4">
                    {fields
                      .filter((f) => filled(draft.details[f.id]))
                      .map((f) => {
                        const v = draft.details[f.id]
                        const shown =
                          f.kind === "single" || f.kind === "multi"
                            ? (Array.isArray(v) ? v : [v]).map((o) => t(`cs.f.${f.id}.${o}`)).join(", ")
                            : String(v)
                        return (
                          <li key={f.id}>
                            <span className="block text-meta text-ink-muted">{t(`cs.f.${f.id}`)}</span>
                            {shown}
                          </li>
                        )
                      })}
                  </ul>
                </Summary>
              )}
              <Summary label={t("cs.sum.message")} onEdit={() => goTo(1)} editLabel={t("cs.edit")}>
                <p className="whitespace-pre-line">{draft.message.trim()}</p>
              </Summary>
              <Summary label={t("cs.sum.contact")} onEdit={() => goTo(2)} editLabel={t("cs.edit")}>
                <p>{displayName}</p>
                <p>{draft.email.trim()}</p>
                {draft.phone.trim() && <p>{draft.phone.trim()}</p>}
                <p className="text-ink-muted">
                  {t(`cs.f.method.${draft.contact_method}`)}
                  {draft.contact_method === "phone" && draft.slot ? ` · ${t(`contact.slot.${draft.slot}`)}` : ""}
                </p>
              </Summary>
            </dl>
            {sendError && (
              <p className="panel-quiet mt-8 text-meta text-danger" role="alert" data-testid="concierge-error">
                {sendError}
              </p>
            )}
          </div>
        )}

        {/* ——— Navigation ——— */}
        {step > 0 && (
          <div className="mt-12 flex flex-col-reverse items-stretch gap-4 xsmall:flex-row xsmall:items-center xsmall:justify-between">
            {step > firstStep ? (
              <button type="button" onClick={() => goTo(step - 1)} className="t-link self-start">
                <span aria-hidden className="rtl:rotate-180">←</span>
                {t("cs.back")}
              </button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={next}
                className={buttonVariants({ size: "large", className: "w-full xsmall:w-auto" })}
                data-testid="concierge-next"
              >
                {t("cs.next")}
              </button>
            ) : (
              <button
                type="button"
                onClick={send}
                disabled={sending}
                aria-busy={sending}
                className={buttonVariants({ size: "large", className: "w-full xsmall:w-auto" })}
                data-testid="concierge-send"
              >
                {sending ? t("cs.sending") : t("cs.send")}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* ———————————————————————— Briques ———————————————————————— */

type A11y = {
  id: string
  "aria-invalid"?: true
  "aria-describedby"?: string
  "aria-required"?: true
}

function Field({
  id,
  label,
  required,
  optional,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  required?: boolean
  optional?: boolean
  hint?: string
  error?: string
  children: (a: A11y) => ReactNode
}) {
  const t = useT()
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ")
  return (
    <div>
      <label htmlFor={id} className="t-label mb-1.5 flex items-baseline gap-x-2">
        <span>
          {label}
          {required && <span aria-hidden> *</span>}
        </span>
        {optional && <span className="normal-case tracking-normal">· {t("cs.optional")}</span>}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
        "aria-required": required ? true : undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="t-meta mt-2">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="mt-2 text-meta text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

function Choice({
  legend,
  name,
  type,
  options,
  value,
  onChange,
  required,
  optional,
  multiHint,
  error,
  className = "",
}: {
  legend: string
  name: string
  type: "radio" | "checkbox"
  options: { value: string; label: string }[]
  value: string[]
  onChange: (v: string[]) => void
  required?: boolean
  optional?: boolean
  multiHint?: string
  error?: string
  className?: string
}) {
  const t = useT()
  const errId = `${name}-err`
  return (
    <fieldset
      className={className}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errId : undefined}
    >
      <legend className="t-label mb-3 flex flex-wrap items-baseline gap-x-2">
        <span>
          {legend}
          {required && <span aria-hidden> *</span>}
        </span>
        {optional && <span className="normal-case tracking-normal">· {t("cs.optional")}</span>}
        {multiHint && <span className="normal-case tracking-normal">· {multiHint}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => {
          const checked = value.includes(o.value)
          return (
            <label key={o.value} className="cursor-pointer">
              <input
                type={type}
                name={name}
                value={o.value}
                checked={checked}
                aria-invalid={error && i === 0 ? true : undefined}
                onChange={() => {
                  if (type === "radio") onChange(checked && optional ? [] : [o.value])
                  else onChange(checked ? value.filter((v) => v !== o.value) : [...value, o.value])
                }}
                onClick={() => {
                  // radio facultatif : un second clic désélectionne
                  if (type === "radio" && checked && optional) onChange([])
                }}
                className="peer sr-only"
              />
              <span className={chipCls}>{o.label}</span>
            </label>
          )
        })}
      </div>
      {error && (
        <p id={errId} className="mt-3 text-meta text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}

function DetailField({
  uid,
  field,
  value,
  error,
  onChange,
}: {
  uid: string
  field: TopicField
  value: string | string[] | undefined
  error?: string
  onChange: (v: string | string[]) => void
}) {
  const t = useT()
  const id = `${uid}-${field.id}`
  if (field.kind === "single" || field.kind === "multi") {
    const current = Array.isArray(value) ? value : value ? [value] : []
    return (
      <Choice
        legend={t(`cs.f.${field.id}`)}
        name={id}
        type={field.kind === "single" ? "radio" : "checkbox"}
        options={(field.options ?? []).map((o) => ({ value: o, label: t(`cs.f.${field.id}.${o}`) }))}
        value={current}
        onChange={(v) => onChange(field.kind === "single" ? v[0] ?? "" : v)}
        required={field.required}
        optional={!field.required}
        multiHint={field.kind === "multi" ? t("cs.multi") : undefined}
        error={error}
      />
    )
  }
  return (
    <Field
      id={id}
      label={t(`cs.f.${field.id}`)}
      required={field.required}
      optional={!field.required}
      hint={field.hint ? t(field.hint) : undefined}
      error={error}
    >
      {(a) => (
        <input
          {...a}
          type={field.kind === "date" ? "date" : "text"}
          autoComplete={field.autoComplete ?? "off"}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder ? t(field.placeholder) : undefined}
          className={`${inputCls} ${field.kind === "date" ? "max-w-[260px]" : ""}`}
        />
      )}
    </Field>
  )
}

function Summary({
  label,
  onEdit,
  editLabel,
  children,
}: {
  label: string
  onEdit?: () => void
  editLabel: string
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-1 gap-y-2 py-6 xsmall:grid-cols-[160px_1fr_auto] xsmall:gap-x-6">
      <dt className="t-label pt-0.5">{label}</dt>
      <dd className="text-body text-ink">{children}</dd>
      {onEdit && (
        <dd className="xsmall:text-end">
          <button type="button" onClick={onEdit} className="t-action">
            {editLabel}
          </button>
        </dd>
      )}
    </div>
  )
}
