/**
 * E-mails transactionnels Dr Burgener — chaque gabarit renvoie {subject, html, text}.
 * Langue : data.locale (BCP-47, ex. 'fr-FR'), repli anglais.
 */
import {
  addressLines,
  box,
  button,
  colon,
  definitionList,
  esc,
  escMultiline,
  eyebrow,
  formatDate,
  fullName,
  hairline,
  keyValues,
  layout,
  makeCtx,
  money,
  num,
  paragraph,
  quote,
  signature,
  textBody,
  type Ctx,
} from "./layout"
import {
  bankDetails,
  itemLineTotal,
  itemsTable,
  itemTitle,
  itemVariant,
  orderGift,
  orderPayment,
  orderSamples,
  paymentLabel,
  vatAmount,
  type MailItem,
  type MailOrder,
} from "./order-data"
import { STRINGS } from "./strings"

export type RenderedEmail = { subject: string; html: string; text: string; lang: string }

type Logger = { warn: (m: string) => void }

function storefrontUrl(path: string): string {
  const origin = (process.env.STOREFRONT_URL || "http://localhost:8000").replace(/\/+$/, "")
  return `${origin}${path}`
}

function addressBlock(ctx: Ctx, label: string, lines: string[]): string {
  if (!lines.length) return ""
  // <bdi> : chaque ligne isolée (téléphone, n° de rue corrects en RTL)
  return `${eyebrow(ctx, label)}${paragraph(ctx, lines.map((l) => `<bdi>${esc(l)}</bdi>`).join("<br>"), { size: 14 })}`
}

/* -------------------------------------------------- confirmation de commande */

export function orderConfirmation(
  data: { order: MailOrder; locale?: string },
  logger?: Logger
): RenderedEmail {
  const order = data.order
  const ctx = makeCtx(data.locale ?? order.metadata?.locale)
  const o = ctx.s.order
  const n = String(order.display_id ?? "")
  const cur = order.currency_code
  const items = order.items ?? []
  const samples = orderSamples(order)
  const gift = orderGift(order)
  const pay = orderPayment(order)
  const name = fullName(order.shipping_address) || fullName(order.customer)
  const total = money(ctx, order.total, cur)

  const shippingAmount = num(order.shipping_subtotal ?? order.shipping_total)
  const discount = num(order.discount_subtotal ?? order.discount_total)
  const vat = vatAmount(order)
  const totals: [string, string][] = [
    [o.subtotal, esc(money(ctx, order.item_subtotal ?? order.subtotal, cur))],
    [o.shipping, esc(shippingAmount > 0 ? money(ctx, shippingAmount, cur) : o.shippingFree)],
  ]
  if (discount > 0) totals.push([o.discount, `− ${esc(money(ctx, discount, cur))}`])
  if (vat > 0) totals.push([o.tax, esc(money(ctx, vat, cur))])
  totals.push([o.total, esc(total)])

  // Paiement
  let payBlock = ""
  const payText: string[] = []
  if (pay.kind === "bank") {
    const bank = bankDetails(logger)
    const rows: [string, string][] = []
    if (pay.reference) rows.push([o.bankReference, `<strong>${esc(pay.reference)}</strong>`])
    if (bank.iban) {
      rows.push([o.bankBeneficiary, esc(bank.beneficiary)])
      rows.push([o.bankIban, `<span dir="ltr">${esc(bank.iban)}</span>`])
      if (bank.bic) rows.push([o.bankBic, `<span dir="ltr">${esc(bank.bic)}</span>`])
      if (bank.bank) rows.push([o.bankName, esc(bank.bank)])
    }
    payBlock = box(
      `${eyebrow(ctx, o.bankTitle)}${paragraph(ctx, esc(o.bankIntro(total)), { size: 14 })}${definitionList(
        ctx,
        rows
      )}${bank.iban ? "" : paragraph(ctx, esc(o.bankPending), { size: 14, muted: true })}`
    )
    payText.push(`${o.bankTitle.toUpperCase()}`, o.bankIntro(total))
    for (const [k, v] of rows) payText.push(`${k}${colon(ctx)}${v.replace(/<[^>]+>/g, "")}`)
    if (!bank.iban) payText.push(o.bankPending)
  } else if (pay.kind === "invoice") {
    payBlock = box(paragraph(ctx, esc(o.invoiceNote), { size: 14 }))
    payText.push(o.invoiceNote)
  }

  const giftBlock = gift.is_gift
    ? box(
        `${eyebrow(ctx, o.gift)}${
          gift.message
            ? `${paragraph(
                ctx,
                `<em style="font-family:${ctx.serif};font-size:17px;line-height:26px;">${quote(
                  ctx,
                  escMultiline(gift.message)
                )}</em>`
              )}`
            : ""
        }${paragraph(ctx, esc(o.giftNote), { size: 13, muted: true })}`
      )
    : ""

  const samplesBlock = samples.length
    ? `${eyebrow(ctx, o.samples)}${paragraph(ctx, samples.map((s) => esc(s.title)).join("<br>"), { size: 14 })}`
    : ""

  const body = [
    paragraph(ctx, esc(ctx.s.greeting(name))),
    paragraph(ctx, esc(o.intro)),
    hairline(16),
    keyValues(ctx, [
      [o.number, `<strong>${esc(n)}</strong>`],
      [o.date, esc(formatDate(ctx, order.created_at))],
      [o.paymentMethod, esc(paymentLabel(ctx, pay.kind))],
    ]),
    hairline(16),
    eyebrow(ctx, o.selection),
    itemsTable(ctx, items, cur, { prices: true }),
    `<div style="height:20px;line-height:20px;font-size:0;">&nbsp;</div>`,
    keyValues(ctx, totals, { strongLast: true }),
    hairline(24),
    samplesBlock,
    giftBlock ? `${giftBlock}<div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>` : "",
    payBlock ? `${payBlock}<div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>` : "",
    addressBlock(ctx, o.shippingAddress, addressLines(ctx, order.shipping_address)),
    hairline(16),
    paragraph(ctx, esc(o.closing)),
    signature(ctx),
  ].join("\n")

  const subject = o.subject(n)
  const text = textBody([
    ctx.s.greeting(name),
    "",
    o.intro,
    "",
    `${o.number}${colon(ctx)}${n}`,
    `${o.date}${colon(ctx)}${formatDate(ctx, order.created_at)}`,
    `${o.paymentMethod}${colon(ctx)}${paymentLabel(ctx, pay.kind)}`,
    "",
    o.selection.toUpperCase(),
    ...items.map(
      (it) =>
        `- ${itemTitle(it)}${itemVariant(it) ? ` (${itemVariant(it)})` : ""} × ${num(it.quantity)} — ${money(
          ctx,
          itemLineTotal(it),
          cur
        )}`
    ),
    "",
    ...totals.map(([k, v]) => `${k}${colon(ctx)}${v.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, " ")}`),
    samples.length ? `\n${o.samples.toUpperCase()}\n${samples.map((s) => `- ${s.title}`).join("\n")}` : null,
    gift.is_gift ? `\n${o.gift.toUpperCase()}${gift.message ? `\n${quote(ctx, gift.message)}` : ""}\n${o.giftNote}` : null,
    payText.length ? `\n${payText.join("\n")}` : null,
    "",
    o.shippingAddress.toUpperCase(),
    ...addressLines(ctx, order.shipping_address),
    "",
    o.closing,
    ctx.s.signoff,
    ctx.s.signature,
  ])
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: o.preheader, heading: o.title, body }),
    text,
    lang: ctx.lang,
  }
}

/* -------------------------------------------------------------- expédition */

export type MailFulfillment = {
  id?: string
  labels?: { tracking_number?: string | null; tracking_url?: string | null; label_url?: string | null }[] | null
  items?: { line_item_id?: string | null; title?: string | null; quantity?: unknown }[] | null
}

export function shipment(data: {
  order: MailOrder
  fulfillment?: MailFulfillment | null
  locale?: string
}): RenderedEmail {
  const order = data.order
  const ctx = makeCtx(data.locale ?? order.metadata?.locale)
  const sh = ctx.s.shipment
  const n = String(order.display_id ?? "")
  const name = fullName(order.shipping_address) || fullName(order.customer)
  const labels = (data.fulfillment?.labels ?? []).filter((l) => l && (l.tracking_number || l.tracking_url))

  // Articles expédiés : ceux du fulfillment (quantités), illustrés par les lignes de commande
  const fItems = data.fulfillment?.items ?? []
  let items: MailItem[] = order.items ?? []
  const quantities: Record<string, number> = {}
  if (fItems.length) {
    const byId = new Map((order.items ?? []).map((i) => [i.id, i]))
    items = fItems.map((fi) => {
      const li = fi.line_item_id ? byId.get(fi.line_item_id) : undefined
      const merged: MailItem = li ? { ...li } : { id: fi.line_item_id ?? undefined, title: fi.title }
      if (merged.id) quantities[merged.id] = num(fi.quantity)
      else merged.quantity = fi.quantity
      return merged
    })
  }

  const trackingRows = labels.map((l) => {
    const num_ = l.tracking_number ? esc(l.tracking_number) : ""
    const link = l.tracking_url
      ? `<a href="${esc(l.tracking_url)}" style="color:#111111;text-decoration:underline;">${num_ || esc(sh.trackCta)}</a>`
      : num_
    return [sh.trackingNumber, `<span dir="ltr">${link}</span>`] as [string, string]
  })
  const firstUrl = labels.find((l) => l.tracking_url)?.tracking_url

  const body = [
    paragraph(ctx, esc(ctx.s.greeting(name))),
    paragraph(ctx, esc(sh.intro(n))),
    labels.length
      ? `${hairline(16)}${eyebrow(ctx, sh.tracking)}${definitionList(ctx, trackingRows)}${
          firstUrl ? button(ctx, firstUrl, sh.trackCta) : ""
        }`
      : "",
    hairline(16),
    eyebrow(ctx, sh.items),
    itemsTable(ctx, items, order.currency_code, { prices: false, quantities }),
    `<div style="height:32px;line-height:32px;font-size:0;">&nbsp;</div>`,
    addressBlock(ctx, sh.address, addressLines(ctx, order.shipping_address)),
    hairline(16),
    paragraph(ctx, esc(ctx.s.order.closing)),
    signature(ctx),
  ].join("\n")

  const subject = sh.subject(n)
  const text = textBody([
    ctx.s.greeting(name),
    "",
    sh.intro(n),
    labels.length ? `\n${sh.tracking.toUpperCase()}` : null,
    ...labels.map((l) => `${sh.trackingNumber}${colon(ctx)}${l.tracking_number ?? ""} ${l.tracking_url ?? ""}`.trim()),
    "",
    sh.items.toUpperCase(),
    ...items.map((it) => `- ${itemTitle(it)} × ${it.id && quantities[it.id] !== undefined ? quantities[it.id] : num(it.quantity)}`),
    "",
    sh.address.toUpperCase(),
    ...addressLines(ctx, order.shipping_address),
    "",
    ctx.s.signoff,
    ctx.s.signature,
  ])
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: sh.preheader, heading: sh.title, body }),
    text,
    lang: ctx.lang,
  }
}

/* ------------------------------------------------------ mot de passe oublié */

export function passwordReset(data: { url: string; locale?: string; name?: string }): RenderedEmail {
  const ctx = makeCtx(data.locale)
  const r = ctx.s.reset
  const body = [
    paragraph(ctx, esc(ctx.s.greeting(data.name))),
    paragraph(ctx, esc(r.intro)),
    `<div style="height:12px;line-height:12px;font-size:0;">&nbsp;</div>`,
    button(ctx, data.url, r.cta),
    paragraph(ctx, esc(r.expiry), { size: 13, muted: true }),
    paragraph(ctx, esc(r.ignore), { size: 13, muted: true }),
    paragraph(
      ctx,
      `${esc(r.fallback)}<br><a href="${esc(data.url)}" dir="ltr" style="color:#6B6B6B;word-break:break-all;">${esc(
        data.url
      )}</a>`,
      { size: 12, muted: true }
    ),
    hairline(16),
    signature(ctx),
  ].join("\n")
  const text = textBody([
    ctx.s.greeting(data.name),
    "",
    r.intro,
    "",
    `${r.cta}${colon(ctx)}${data.url}`,
    "",
    r.expiry,
    r.ignore,
    "",
    ctx.s.signoff,
    ctx.s.signature,
  ])
  return {
    subject: r.subject,
    html: layout(ctx, { title: r.subject, preheader: r.preheader, heading: r.title, body }),
    text,
    lang: ctx.lang,
  }
}

/* ------------------------------------------------------------- rétractation */

export type MailWithdrawal = {
  id?: string
  order_display_id: string
  email: string
  name: string
  address?: string | null
  items_text?: string | null
  received_at?: string | Date | null
  message?: string | null
  locale?: string | null
  created_at?: string | Date | null
}

function withdrawalRows(ctx: Ctx, w: MailWithdrawal): [string, string][] {
  const t = ctx.s.withdrawal
  return [
    [t.order, esc(w.order_display_id)],
    [t.name, esc(w.name)],
    [t.email, `<span dir="ltr">${esc(w.email)}</span>`],
    [t.address, escMultiline(w.address)],
    [t.items, escMultiline(w.items_text)],
    [t.receivedAt, w.received_at ? esc(formatDate(ctx, w.received_at)) : ""],
    [t.message, escMultiline(w.message)],
    [t.requestDate, esc(formatDate(ctx, w.created_at))],
  ]
}

export function withdrawalAck(data: { withdrawal: MailWithdrawal; locale?: string }): RenderedEmail {
  const w = data.withdrawal
  const ctx = makeCtx(data.locale ?? w.locale)
  const t = ctx.s.withdrawal
  const rows = withdrawalRows(ctx, w)
  const body = [
    paragraph(ctx, esc(ctx.s.greeting(w.name))),
    paragraph(ctx, esc(t.intro(w.order_display_id))),
    paragraph(ctx, esc(t.next)),
    paragraph(ctx, esc(t.refund), { size: 14, muted: true }),
    hairline(16),
    eyebrow(ctx, t.summary),
    definitionList(ctx, rows),
    hairline(16),
    signature(ctx),
  ].join("\n")
  const subject = t.subject(w.order_display_id)
  const text = textBody([
    ctx.s.greeting(w.name),
    "",
    t.intro(w.order_display_id),
    t.next,
    t.refund,
    "",
    t.summary.toUpperCase(),
    ...rows
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}${colon(ctx)}${v.replace(/<br>/g, " / ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&")}`),
    "",
    ctx.s.signoff,
    ctx.s.signature,
  ])
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: t.preheader, heading: t.title, body }),
    text,
    lang: ctx.lang,
  }
}

/** Notification interne (boutique) — en français, toutes les données de la déclaration. */
export function withdrawalNotify(data: {
  withdrawal: MailWithdrawal
  order?: { id: string; display_id?: unknown; email?: string | null } | null
}): RenderedEmail {
  const w = data.withdrawal
  const ctx = makeCtx("fr-CH")
  const rows = withdrawalRows(ctx, w)
  rows.push(["Langue du client", esc(w.locale || "—")])
  rows.push([
    "Commande en base",
    data.order
      ? esc(`trouvée (${data.order.id}${data.order.email && data.order.email !== w.email ? ` · e-mail commande ${data.order.email}` : ""})`)
      : "introuvable — vérifier le numéro avec le client",
  ])
  const subject = `[Rétractation] Commande n° ${w.order_display_id} — ${w.name}`
  const body = [
    paragraph(
      ctx,
      `Une déclaration de rétractation a été reçue via le formulaire du site${w.id ? ` (réf. ${esc(w.id)})` : ""}.`
    ),
    paragraph(
      ctx,
      "Accusé de réception envoyé au client. À traiter : contacter le client sous deux jours ouvrés, organiser le retour, rembourser au plus tard 14 jours après la déclaration.",
      { size: 14, muted: true }
    ),
    hairline(16),
    definitionList(ctx, rows),
  ].join("\n")
  const text = textBody([
    "Déclaration de rétractation reçue via le site.",
    "",
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k} : ${v.replace(/<br>/g, " / ").replace(/<[^>]+>/g, "")}`),
  ])
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: subject, heading: "Demande de rétractation", body }),
    text,
    lang: "fr",
  }
}

/* --------------------------------------------------------------- bienvenue */

export function welcome(data: { first_name?: string; last_name?: string; locale?: string; country_code?: string }): RenderedEmail {
  const ctx = makeCtx(data.locale)
  const t = ctx.s.welcome
  const name = fullName(data)
  const url = storefrontUrl(`/${(data.country_code || "ch").toLowerCase()}/account`)
  const body = [
    paragraph(ctx, esc(ctx.s.greeting(name))),
    paragraph(ctx, esc(t.intro)),
    `<div style="height:12px;line-height:12px;font-size:0;">&nbsp;</div>`,
    button(ctx, url, t.cta),
    hairline(16),
    signature(ctx),
  ].join("\n")
  const text = textBody([ctx.s.greeting(name), "", t.intro, "", `${t.cta}${colon(ctx)}${url}`, "", ctx.s.signoff, ctx.s.signature])
  return {
    subject: t.subject,
    html: layout(ctx, { title: t.subject, preheader: t.preheader, heading: t.title, body }),
    text,
    lang: ctx.lang,
  }
}

/* ---------------------------------------- formulaire de contact (module contact-request) */

type ContactRequest = {
  reference?: string
  topic?: string
  first_name?: string
  last_name?: string
  email?: string
  phone?: string | null
  message?: string
  locale?: string | null
  contact_method?: string
  slot?: string | null
  details?: Record<string, unknown> | null
  country_code?: string | null
}

export function contactAck(data: { request: ContactRequest; locale?: string }): RenderedEmail {
  const r = data.request ?? {}
  const ctx = makeCtx(data.locale ?? r.locale)
  const t = ctx.s.contact
  const ref = r.reference ?? ""
  const name = fullName(r)
  const body = [
    paragraph(ctx, esc(ctx.s.greeting(name))),
    paragraph(ctx, esc(t.intro)),
    hairline(16),
    definitionList(ctx, [
      [t.reference, `<span dir="ltr">${esc(ref)}</span>`],
      [t.yourMessage, escMultiline(r.message)],
    ]),
    hairline(16),
    signature(ctx),
  ].join("\n")
  const subject = t.subject(ref)
  const text = textBody([ctx.s.greeting(name), "", t.intro, "", `${t.reference}${colon(ctx)}${ref}`, "", r.message ?? "", "", ctx.s.signoff, ctx.s.signature])
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: t.preheader, heading: t.title, body }),
    text,
    lang: ctx.lang,
  }
}

export function contactInternal(data: { request: ContactRequest }): RenderedEmail {
  const r = data.request ?? {}
  const ctx = makeCtx("fr-CH")
  const details = Object.entries(r.details ?? {}).map(
    ([k, v]) => [k, esc(Array.isArray(v) ? v.join(", ") : String(v ?? ""))] as [string, string]
  )
  const rows: [string, string][] = [
    ["Référence", esc(r.reference)],
    ["Sujet", esc(r.topic)],
    ["Nom", esc(fullName(r))],
    ["E-mail", esc(r.email)],
    ["Téléphone", esc(r.phone ?? "")],
    ["Contact souhaité", esc([r.contact_method, r.slot].filter(Boolean).join(" · "))],
    ["Langue / pays", esc([r.locale, r.country_code].filter(Boolean).join(" · "))],
    ...details,
    ["Message", escMultiline(r.message)],
  ]
  const subject = `[Contact · ${r.topic ?? "autre"}] ${r.reference ?? ""} — ${fullName(r)}`
  const body = [paragraph(ctx, "Nouvelle demande reçue via le formulaire de contact du site."), hairline(16), definitionList(ctx, rows)].join("\n")
  const text = textBody(rows.filter(([, v]) => v).map(([k, v]) => `${k} : ${v.replace(/<br>/g, "\n").replace(/<[^>]+>/g, "")}`))
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: subject, heading: "Demande de contact", body }),
    text,
    lang: "fr",
  }
}

/* ------------------------------------------------------------- générique */

function generic(template: string, data: Record<string, unknown>): RenderedEmail {
  const ctx = makeCtx(data.locale)
  const subject = String(data.subject ?? `Dr Burgener Switzerland`)
  const message = String(data.message ?? data.text ?? "")
  const body = [paragraph(ctx, escMultiline(message)), signature(ctx)].join("\n")
  return {
    subject,
    html: layout(ctx, { title: subject, preheader: subject, heading: subject, body }),
    text: textBody([message, "", `(${template})`]),
    lang: ctx.lang,
  }
}

export const TEMPLATES = [
  "order-confirmation",
  "shipment",
  "password-reset",
  "withdrawal-ack",
  "withdrawal-notify",
  "welcome",
  "contact-request-acknowledgement",
  "contact-request-internal",
] as const

export function renderEmail(template: string, data: Record<string, unknown>, logger?: Logger): RenderedEmail {
  const d = data as any
  switch (template) {
    case "order-confirmation":
      return orderConfirmation(d, logger)
    case "shipment":
      return shipment(d)
    case "password-reset":
      return passwordReset(d)
    case "withdrawal-ack":
      return withdrawalAck(d)
    case "withdrawal-notify":
      return withdrawalNotify(d)
    case "welcome":
      return welcome(d)
    case "contact-request-acknowledgement":
      return contactAck(d)
    case "contact-request-internal":
      return contactInternal(d)
    default:
      return generic(template, data)
  }
}

export { STRINGS }
