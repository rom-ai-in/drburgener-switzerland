/**
 * Bordereau de livraison imprimable (A4, noir et blanc).
 * Commande cadeau → « Bordereau cadeau », AUCUN prix ni montant.
 */
import {
  addressLines,
  esc,
  escMultiline,
  formatDate,
  makeCtx,
  money,
  num,
  quote,
  FOOTER_LINE,
} from "./layout"
import { itemLineTotal, itemTitle, itemVariant, orderGift, orderSamples, type MailOrder } from "./order-data"

export function renderPackingSlip(order: MailOrder, opts: { locale?: string } = {}): string {
  const ctx = makeCtx(opts.locale || order.metadata?.locale)
  const t = ctx.s.slip
  const o = ctx.s.order
  const gift = orderGift(order)
  const prices = !gift.is_gift
  const samples = orderSamples(order)
  const cur = order.currency_code
  const items = order.items ?? []
  const title = gift.is_gift ? t.giftTitle : t.title
  const dir = ctx.rtl ? "rtl" : "ltr"
  const n = String(order.display_id ?? "")

  const rows = items
    .map((it) => {
      const variant = itemVariant(it)
      return `<tr>
  <td class="item"><div class="t">${esc(itemTitle(it))}</div>${variant ? `<div class="v">${esc(variant)}</div>` : ""}</td>
  <td class="num">${esc(num(it.quantity))}</td>
  ${prices ? `<td class="num">${esc(money(ctx, it.unit_price, cur))}</td><td class="num">${esc(money(ctx, itemLineTotal(it), cur))}</td>` : ""}
</tr>`
    })
    .join("")

  const shippingAmount = num(order.shipping_subtotal ?? order.shipping_total)
  const totals = prices
    ? `<table class="totals">
  <tr><td>${esc(o.subtotal)}</td><td class="num">${esc(money(ctx, order.item_subtotal ?? order.subtotal, cur))}</td></tr>
  <tr><td>${esc(o.shipping)}</td><td class="num">${esc(shippingAmount > 0 ? money(ctx, shippingAmount, cur) : o.shippingFree)}</td></tr>
  ${num(order.discount_subtotal ?? order.discount_total) > 0 ? `<tr><td>${esc(o.discount)}</td><td class="num">− ${esc(money(ctx, order.discount_subtotal ?? order.discount_total, cur))}</td></tr>` : ""}
  <tr class="grand"><td>${esc(o.total)}</td><td class="num">${esc(money(ctx, order.total, cur))}</td></tr>
</table>`
    : ""

  return `<!DOCTYPE html>
<html lang="${ctx.intl.split("-u-")[0]}" dir="${dir}">
<head>
<meta charset="utf-8">
<title>${esc(title)} — ${esc(n)}</title>
<style>
  @page { size: A4; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #fff; color: #000; }
  body { font-family: ${ctx.sans}; font-size: 10.5pt; line-height: 1.5; }
  .page { max-width: 178mm; margin: 0 auto; padding: 10mm 0; }
  .brand { text-align: center; direction: ltr; }
  .brand .w { font-family: 'Didot','Bodoni 72','Bodoni MT','Times New Roman',serif; font-size: 22pt; letter-spacing: 6px; }
  .brand .s { font-size: 7.5pt; letter-spacing: 5px; color: #444; margin-top: 4px; }
  hr { border: 0; border-top: 0.6pt solid #999; margin: 8mm 0; }
  h1 { font-family: ${ctx.serif}; font-weight: 400; font-size: 17pt; text-align: center; margin: 0 0 6mm; letter-spacing: ${ctx.ls(1)}; }
  .meta { display: flex; justify-content: space-between; gap: 10mm; }
  .label { font-size: 7.5pt; letter-spacing: ${ctx.ls(2)}; text-transform: uppercase; color: #444; margin-bottom: 1.5mm; }
  table { width: 100%; border-collapse: collapse; }
  .items th { font-size: 7.5pt; letter-spacing: ${ctx.ls(2)}; text-transform: uppercase; color: #444; font-weight: 400; text-align: start; padding: 0 0 2mm; border-bottom: 0.6pt solid #000; }
  .items td { padding: 3mm 0; border-bottom: 0.4pt solid #bbb; vertical-align: top; }
  .items th.num, .items td.num { text-align: end; white-space: nowrap; padding-inline-start: 5mm; }
  .item .v { color: #444; font-size: 9pt; }
  .totals { width: 70mm; margin-inline-start: auto; margin-top: 4mm; }
  .totals td { padding: 1mm 0; }
  .totals td.num { text-align: end; }
  .totals .grand td { border-top: 0.6pt solid #000; padding-top: 2mm; font-weight: 600; }
  .box { border: 0.6pt solid #000; padding: 5mm 6mm; margin-top: 8mm; }
  .gift-message { font-family: ${ctx.serif}; font-size: 13pt; font-style: italic; }
  .foot { margin-top: 12mm; text-align: center; font-size: 7.5pt; color: #444; direction: ltr; letter-spacing: 0.5px; }
  .thanks { text-align: center; margin-top: 10mm; font-family: ${ctx.serif}; font-size: 11pt; }
  .no-print { text-align: center; margin: 0 0 6mm; }
  .no-print button { font: inherit; font-size: 8pt; letter-spacing: 3px; text-transform: uppercase; background: #000; color: #fff; border: 0; padding: 3mm 8mm; cursor: pointer; }
  @media print { .no-print { display: none; } .page { padding: 0; } }
</style>
</head>
<body>
<div class="page">
  <div class="no-print"><button type="button" onclick="window.print()">Imprimer · Print</button></div>
  <div class="brand"><div class="w">DR BURGENER</div><div class="s">SWITZERLAND</div></div>
  <hr>
  <h1>${esc(title)}</h1>
  <div class="meta">
    <div>
      <div class="label">${esc(t.order)}</div><div><strong>${esc(n)}</strong></div>
      <div class="label" style="margin-top:4mm">${esc(t.date)}</div><div>${esc(formatDate(ctx, order.created_at))}</div>
    </div>
    <div>
      <div class="label">${esc(t.shipTo)}</div>
      <div>${addressLines(ctx, order.shipping_address).map((l) => `<bdi>${esc(l)}</bdi>`).join("<br>")}</div>
    </div>
  </div>
  <hr>
  <table class="items">
    <thead><tr><th>${esc(t.items)}</th><th class="num">${esc(t.qty)}</th>${
      prices ? `<th class="num">${esc(t.unitPrice)}</th><th class="num">${esc(t.lineTotal)}</th>` : ""
    }</tr></thead>
    <tbody>${rows}</tbody>
  </table>
  ${totals}
  ${
    samples.length
      ? `<div class="box"><div class="label">${esc(t.samples)}</div>${samples.map((s) => `<div>${esc(s.title)}</div>`).join("")}</div>`
      : ""
  }
  ${
    gift.is_gift && gift.message
      ? `<div class="box"><div class="label">${esc(t.giftMessage)}</div><div class="gift-message">${quote(ctx, escMultiline(gift.message))}</div></div>`
      : ""
  }
  <div class="thanks">${esc(t.thanks)}</div>
  <div class="foot">${esc(FOOTER_LINE)}</div>
</div>
</body>
</html>`
}
