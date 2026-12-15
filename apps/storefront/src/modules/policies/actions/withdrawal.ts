"use server"

import { headers } from "next/headers"

import { sdk } from "@lib/config"
import { resolveLocale } from "@lib/i18n/server"

export type WithdrawalField =
  | "name"
  | "email"
  | "order"
  | "address"
  | "items"
  | "received"

export type WithdrawalState =
  | { status: "idle" }
  | { status: "success"; reference: string | null; email: string }
  | {
      status: "error"
      error: "invalid" | "rate" | "send" | "unavailable"
      fields?: WithdrawalField[]
      values?: Record<string, string>
    }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Déclaration de rétractation en ligne (directive 2011/83/UE, art. 11 §3) —
 * transmise au backend POST /store/drb/withdrawals, qui enregistre la demande
 * et envoie l'accusé de réception sur support durable (e-mail).
 * Appel serveur : URL interne + clé publishable de lib/config (sdk).
 */
export async function submitWithdrawal(
  _prev: WithdrawalState,
  formData: FormData
): Promise<WithdrawalState> {
  const get = (k: string) => String(formData.get(k) ?? "").trim()
  const values = {
    name: get("name"),
    email: get("email"),
    order: get("order"),
    address: get("address"),
    items: get("items"),
    received: get("received"),
    message: get("message"),
  }

  const fields: WithdrawalField[] = []
  if (values.name.length < 2) fields.push("name")
  if (!EMAIL_RE.test(values.email)) fields.push("email")
  const orderDigits = values.order.replace(/\D/g, "")
  if (!orderDigits) fields.push("order")
  if (values.address.length < 5) fields.push("address")
  if (values.items.length < 2) fields.push("items")
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.received)) fields.push("received")
  if (fields.length) return { status: "error", error: "invalid", fields, values }

  const h = await headers()
  const ip =
    h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || ""
  const locale = await resolveLocale().catch(() => undefined)

  try {
    const res = await sdk.client.fetch<Record<string, unknown>>(
      "/store/drb/withdrawals",
      {
        method: "POST",
        headers: ip ? { "x-drb-client-ip": ip } : {},
        body: {
          order_display_id: Number(orderDigits),
          email: values.email,
          name: values.name,
          address: values.address,
          items_text: values.items,
          received_at: values.received,
          message: values.message || undefined,
          locale,
        },
      }
    )
    const w = (res?.withdrawal ?? res) as Record<string, unknown> | undefined
    const reference =
      (typeof w?.reference === "string" && w.reference) ||
      (typeof w?.id === "string" && w.id) ||
      null
    return { status: "success", reference, email: values.email }
  } catch (e: unknown) {
    const err = e as { status?: number; response?: { status?: number } }
    const status = Number(err?.status ?? err?.response?.status ?? 0)
    if (status === 429) return { status: "error", error: "rate", values }
    if (status === 400) return { status: "error", error: "invalid", values }
    // Route pas encore déployée côté backend → message gracieux + e-mail
    if (status === 404) return { status: "error", error: "unavailable", values }
    return { status: "error", error: "send", values }
  }
}
