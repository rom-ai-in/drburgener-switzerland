"use server"

import { headers } from "next/headers"

import { sdk } from "@lib/config"
import { resolveLocale } from "@lib/i18n/server"
import type { ContactPayload } from "@lib/util/contact-topics"

export type ContactResult =
  | { ok: true; reference: string }
  | { ok: false; error: "rate" | "invalid" | "send"; fields?: string[] }

/**
 * Envoie une demande du formulaire guidé au backend
 * (POST /store/contact-requests). Appelée côté serveur : URL interne,
 * aucune exposition CORS, IP du visiteur transmise pour la limite anti-abus.
 */
export async function submitContactRequest(
  payload: ContactPayload
): Promise<ContactResult> {
  const h = await headers()
  const ip =
    h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || ""
  const locale = await resolveLocale().catch(() => undefined)

  try {
    const res = await sdk.client.fetch<{ reference: string }>(
      "/store/contact-requests",
      {
        method: "POST",
        headers: ip ? { "x-drb-client-ip": ip } : {},
        body: { ...payload, locale },
      }
    )
    return { ok: true, reference: res.reference }
  } catch (e: unknown) {
    const err = e as { status?: number; response?: { status?: number } }
    const status = Number(err?.status ?? err?.response?.status ?? 0)
    console.error(`[contact] envoi refusé (${status || "réseau"}) :`, (e as Error)?.message)
    if (status === 429) return { ok: false, error: "rate" }
    if (status === 400) return { ok: false, error: "invalid" }
    return { ok: false, error: "send" }
  }
}
