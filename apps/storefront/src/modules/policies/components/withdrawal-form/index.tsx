"use client"

import { useActionState, useEffect, useId, useRef, type ReactNode } from "react"

import { CONTACT } from "@lib/contact"
import { useT } from "@lib/i18n"
import { buttonVariants } from "@modules/common/components/ui"
import {
  submitWithdrawal,
  type WithdrawalField,
  type WithdrawalState,
} from "@modules/policies/actions/withdrawal"

const inputCls =
  "w-full border-b border-hairline bg-transparent py-2.5 text-body text-ink outline-none transition-colors duration-200 placeholder:text-ink-muted aria-[invalid=true]:border-danger focus:border-ink"

const FIELD_KEYS: Record<WithdrawalField, string> = {
  name: "withdrawal.form.name",
  email: "withdrawal.form.email",
  order: "withdrawal.form.order",
  address: "withdrawal.form.address",
  items: "withdrawal.form.items",
  received: "withdrawal.form.received",
}

/**
 * Formulaire de rétractation en ligne (art. 11 §3 directive 2011/83/UE) :
 * server action → backend, puis accusé de réception affiché ET envoyé par
 * e-mail (support durable).
 */
export default function WithdrawalForm() {
  const t = useT()
  const uid = useId()
  const [state, action, pending] = useActionState<WithdrawalState, FormData>(
    submitWithdrawal,
    { status: "idle" }
  )
  const statusRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus()
  }, [state])

  if (state.status === "success") {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="panel flex flex-col gap-y-4 focus:outline-none"
        data-testid="withdrawal-success"
      >
        <p className="t-eyebrow">{t("withdrawal.form.success.eyebrow")}</p>
        <h3 className="t-block-title">{t("withdrawal.form.success.title")}</h3>
        <p className="t-body">{t("withdrawal.form.success.body", { email: state.email })}</p>
        {state.reference && (
          <p className="t-meta">
            {t("withdrawal.form.success.reference", { reference: state.reference })}
          </p>
        )}
      </div>
    )
  }

  const err = state.status === "error" ? state : null
  const invalid = new Set(err?.fields ?? [])
  const v = err?.values ?? {}
  const id = (k: string) => `${uid}-${k}`
  const today = new Date().toISOString().slice(0, 10)

  const field = (
    k: WithdrawalField | "message",
    children: (a: Record<string, unknown>) => ReactNode,
    opts: { optional?: boolean; full?: boolean; hint?: string } = {}
  ) => {
    const isErr = k !== "message" && invalid.has(k)
    const describedBy = [opts.hint ? `${id(k)}-hint` : "", isErr ? `${id(k)}-err` : ""]
      .filter(Boolean)
      .join(" ")
    return (
      <div className={opts.full ? "small:col-span-2" : undefined}>
        <label htmlFor={id(k)} className="t-label mb-1.5 flex items-baseline gap-x-2">
          <span>
            {t(k === "message" ? "withdrawal.form.message" : FIELD_KEYS[k])}
            {!opts.optional && <span aria-hidden> *</span>}
          </span>
          {opts.optional && (
            <span className="normal-case tracking-normal">· {t("withdrawal.form.optional")}</span>
          )}
        </label>
        {children({
          id: id(k),
          name: k,
          required: !opts.optional,
          "aria-invalid": isErr ? true : undefined,
          "aria-describedby": describedBy || undefined,
          defaultValue: v[k] ?? "",
          className: inputCls,
        })}
        {opts.hint && (
          <p id={`${id(k)}-hint`} className="t-meta mt-1.5">
            {opts.hint}
          </p>
        )}
        {isErr && (
          <p id={`${id(k)}-err`} className="mt-1.5 text-meta text-danger">
            {t("withdrawal.form.fieldError")}
          </p>
        )}
      </div>
    )
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-y-9" data-testid="withdrawal-form">
      {err && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="border-s-2 border-danger bg-danger-bg p-5 text-meta leading-6 text-danger focus:outline-none"
          data-testid="withdrawal-error"
        >
          {t(`withdrawal.form.error.${err.error}`, { email: CONTACT.email })}
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-6 gap-y-9 small:grid-cols-2">
        {field("name", (a) => <input {...a} autoComplete="name" />)}
        {field("email", (a) => <input {...a} type="email" inputMode="email" autoComplete="email" />)}
        {field("order", (a) => <input {...a} inputMode="numeric" autoComplete="off" />, {
          hint: t("withdrawal.form.orderHint"),
        })}
        {field("received", (a) => <input {...a} type="date" max={today} />)}
        {field("address", (a) => <textarea {...a} rows={3} autoComplete="street-address" className={`${inputCls} resize-y`} />, {
          full: true,
        })}
        {field("items", (a) => <textarea {...a} rows={3} className={`${inputCls} resize-y`} />, {
          full: true,
          hint: t("withdrawal.form.itemsHint"),
        })}
        {field("message", (a) => <textarea {...a} rows={3} className={`${inputCls} resize-y`} />, {
          full: true,
          optional: true,
        })}
      </div>
      <div className="flex flex-col gap-y-4 small:flex-row small:items-center small:justify-between small:gap-x-8">
        <p className="t-meta">{t("withdrawal.form.required")}</p>
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className={buttonVariants({ variant: "primary", size: "large", className: "w-full small:w-auto" })}
          data-testid="withdrawal-submit"
        >
          {pending ? t("withdrawal.form.sending") : t("withdrawal.form.submit")}
        </button>
      </div>
    </form>
  )
}
