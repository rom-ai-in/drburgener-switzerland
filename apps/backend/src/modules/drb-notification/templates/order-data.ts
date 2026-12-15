/**
 * Données de commande communes aux e-mails et au bordereau :
 * échantillons, cadeau, paiement, coordonnées bancaires, lignes d'articles.
 */
import {
  absoluteUrl,
  colon,
  esc,
  GREY,
  HAIRLINE,
  INK,
  money,
  num,
  type Ctx,
  type MailAddress,
} from "./layout"

export type MailItem = {
  id?: string
  title?: string | null
  product_title?: string | null
  variant_title?: string | null
  subtitle?: string | null
  thumbnail?: string | null
  quantity?: unknown
  unit_price?: unknown
  subtotal?: unknown
  total?: unknown
}

export type MailPayment = { provider_id?: string | null; data?: Record<string, unknown> | null; status?: string | null }

export type MailOrder = {
  id: string
  display_id?: number | string | null
  email?: string | null
  created_at?: string | Date | null
  currency_code?: string | null
  metadata?: Record<string, unknown> | null
  total?: unknown
  subtotal?: unknown
  item_subtotal?: unknown
  item_total?: unknown
  shipping_subtotal?: unknown
  shipping_total?: unknown
  discount_subtotal?: unknown
  discount_total?: unknown
  tax_total?: unknown
  items?: MailItem[] | null
  shipping_address?: MailAddress | null
  shipping_methods?: { name?: string | null; amount?: unknown }[] | null
  payment_collections?: { payments?: MailPayment[] | null; payment_sessions?: MailPayment[] | null }[] | null
  customer?: { first_name?: string | null; last_name?: string | null; metadata?: Record<string, unknown> | null } | null
}

export type Sample = { handle?: string; title: string }

export function orderSamples(order: MailOrder): Sample[] {
  const raw = order.metadata?.samples
  if (!Array.isArray(raw)) return []
  return raw
    .map((s) => (typeof s === "string" ? { title: s } : (s as Sample)))
    .filter((s) => s && typeof s.title === "string" && s.title.trim())
    .slice(0, 2)
}

export function orderGift(order: MailOrder): { is_gift: boolean; message: string } {
  const g = order.metadata?.gift as { is_gift?: unknown; message?: unknown } | undefined
  const is_gift = !!g && (g.is_gift === true || g.is_gift === "true")
  const message = is_gift && typeof g?.message === "string" ? g.message.slice(0, 250).trim() : ""
  return { is_gift, message }
}

export type PaymentKind = "bank" | "invoice" | "card" | "other"

export function orderPayment(order: MailOrder): { kind: PaymentKind; provider_id: string; reference: string } {
  const payments = (order.payment_collections ?? []).flatMap((pc) => pc?.payments ?? [])
  const sessions = (order.payment_collections ?? []).flatMap((pc) => pc?.payment_sessions ?? [])
  const main =
    payments[0] ?? sessions.find((s) => s?.status === "authorized" || s?.status === "captured") ?? sessions[0]
  const provider_id = String(main?.provider_id ?? "")
  const ref = [main, ...payments, ...sessions]
    .map((p) => p?.data?.reference)
    .find((r) => typeof r === "string" && r)
  let kind: PaymentKind = "other"
  if (provider_id.startsWith("pp_bank-transfer")) kind = "bank"
  else if (provider_id === "pp_system_default") kind = "invoice"
  else if (provider_id.includes("stripe")) kind = "card"
  return { kind, provider_id, reference: (ref as string) || "" }
}

export function paymentLabel(ctx: Ctx, kind: PaymentKind): string {
  const o = ctx.s.order
  return kind === "bank" ? o.payBank : kind === "invoice" ? o.payInvoice : kind === "card" ? o.payCard : o.payOther
}

let bankWarned = false
/** Coordonnées bancaires depuis l'environnement — jamais inventées. */
export function bankDetails(logger?: { warn: (m: string) => void }) {
  const iban = (process.env.BANK_IBAN || "").trim()
  if (!iban && !bankWarned) {
    bankWarned = true
    const msg =
      "[mail] BANK_IBAN non défini : les e-mails de virement renvoient au service client (aucun IBAN affiché)"
    if (logger) logger.warn(msg)
    else console.warn(msg)
  }
  return {
    iban,
    beneficiary: (process.env.BANK_BENEFICIARY || "Laboratoire Dr Pauline Burgener SA").trim(),
    bic: (process.env.BANK_BIC || "").trim(),
    bank: (process.env.BANK_NAME || "").trim(),
  }
}

/** TVA : celle de Medusa si calculée, sinon TVA suisse 8,1 % contenue (prix TTC, comme le storefront). */
export function vatAmount(order: MailOrder): number {
  const tax = num(order.tax_total)
  if (tax > 0) return tax
  if ((order.currency_code || "").toLowerCase() === "chf") {
    return Math.round(num(order.total) * (0.081 / 1.081) * 100) / 100
  }
  return 0
}

export function itemTitle(it: MailItem): string {
  return String(it.product_title || it.title || "")
}

export function itemVariant(it: MailItem): string {
  const v = String(it.variant_title || "").trim()
  if (!v || /^default( variant)?$/i.test(v)) return ""
  // le titre produit contient déjà la contenance (« TIME RENEW … (30 ml) »)
  return itemTitle(it).toLowerCase().includes(v.toLowerCase()) ? "" : v
}

export function itemLineTotal(it: MailItem): number {
  const q = num(it.quantity) || 1
  const unit = num(it.unit_price)
  return unit ? unit * q : num(it.subtotal) || num(it.total)
}

/** Lignes d'articles (vignette si URL absolue disponible). */
export function itemsTable(
  ctx: Ctx,
  items: MailItem[],
  currency: string | null | undefined,
  opts: { prices: boolean; quantities?: Record<string, number> }
): string {
  const rows = items
    .map((it) => {
      const qty = opts.quantities && it.id ? opts.quantities[it.id] ?? num(it.quantity) : num(it.quantity)
      const img = absoluteUrl(it.thumbnail)
      const thumb = img
        ? `<td class="thumb" width="72" valign="top" style="width:72px;padding:20px 0;border-bottom:1px solid ${HAIRLINE};"><img src="${esc(
            img
          )}" width="72" alt="" style="width:72px;height:auto;display:block;border:0;"></td>`
        : ""
      const pad = img ? (ctx.rtl ? "20px 16px 20px 0" : "20px 0 20px 16px") : "20px 0"
      const variant = itemVariant(it)
      const price = opts.prices
        ? `<td align="${ctx.end}" valign="top" style="padding:20px 0;border-bottom:1px solid ${HAIRLINE};font-family:${
            ctx.sans
          };font-size:14px;line-height:22px;color:${INK};white-space:nowrap;">${esc(
            money(ctx, itemLineTotal({ ...it, quantity: qty }), currency)
          )}</td>`
        : ""
      return `<tr>${thumb}<td valign="top" style="padding:${pad};border-bottom:1px solid ${HAIRLINE};font-family:${
        ctx.sans
      };"><div style="font-size:14px;line-height:22px;color:${INK};">${esc(itemTitle(it))}</div>${
        variant ? `<div style="font-size:13px;line-height:20px;color:${GREY};">${esc(variant)}</div>` : ""
      }<div style="font-size:13px;line-height:20px;color:${GREY};">${esc(ctx.s.order.qty)}${esc(colon(ctx))}${esc(
        qty
      )}</div></td>${price}</tr>`
    })
    .join("")
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${HAIRLINE};">${rows}</table>`
}
