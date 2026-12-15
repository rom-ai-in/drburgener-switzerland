/**
 * Gabarit HTML des e-mails — esprit « maison de luxe » : fond blanc, noir et
 * gris uniquement, filets #E5E5E5, mise en page en tableaux (600 px, mobile),
 * mot-symbole serif « DR BURGENER » + « SWITZERLAND » en petites capitales.
 */
import { resolveIntl, resolveLang, STRINGS, type Lang, type Strings } from "./strings"

export const INK = "#111111"
export const GREY = "#6B6B6B"
export const HAIRLINE = "#E5E5E5"

export const FOOTER_LINE =
  "Laboratoire Dr Pauline Burgener SA · Rue du Midi 12 · 1003 Lausanne · Switzerland · moments@drburgener.com"

export type Ctx = {
  lang: Lang
  intl: string
  s: Strings
  rtl: boolean
  start: "left" | "right"
  end: "left" | "right"
  sans: string
  serif: string
  /** espacement des capitales (désactivé en arabe : il casse les liaisons) */
  ls: (px: number) => string
}

const SANS_BY_LANG: Partial<Record<Lang, string>> = {
  ar: "'Geeza Pro','Segoe UI',Tahoma,Arial,sans-serif",
  zh: "'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans SC',Arial,sans-serif",
  ja: "'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,'Noto Sans JP',Arial,sans-serif",
  ko: "'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',Arial,sans-serif",
}
const SERIF_BY_LANG: Partial<Record<Lang, string>> = {
  ar: "'Times New Roman',Times,serif",
  zh: "'Songti SC','STSong','SimSun','Noto Serif SC',serif",
  ja: "'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif",
  ko: "'AppleMyungjo','Batang','Noto Serif KR',serif",
}
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif"
const SERIF = "'Didot','Bodoni 72','Bodoni MT','Times New Roman',Times,serif"

export function makeCtx(locale: unknown): Ctx {
  const lang = resolveLang(locale)
  const s = STRINGS[lang]
  const rtl = s.dir === "rtl"
  return {
    lang,
    intl: resolveIntl(locale, lang),
    s,
    rtl,
    start: rtl ? "right" : "left",
    end: rtl ? "left" : "right",
    sans: SANS_BY_LANG[lang] ?? SANS,
    serif: SERIF_BY_LANG[lang] ?? SERIF,
    ls: (px) => (lang === "ar" ? "0" : `${px}px`),
  }
}

/** Deux-points typographique de la langue (espace insécable en français, pleine chasse en CJK). */
export function colon(ctx: Ctx): string {
  if (ctx.lang === "fr") return "\u00a0: "
  if (ctx.lang === "zh" || ctx.lang === "ja") return "："
  return ": "
}

/** Guillemets de la langue pour citer un message client. */
export function quote(ctx: Ctx, inner: string): string {
  const q: Record<string, [string, string]> = {
    fr: ["«\u00a0", "\u00a0»"],
    de: ["„", "“"],
    it: ["«", "»"],
    es: ["«", "»"],
    pt: ["«", "»"],
    ar: ["«", "»"],
    ja: ["「", "」"],
    zh: ["“", "”"],
  }
  const [a, b] = q[ctx.lang] ?? ["“", "”"]
  return `${a}${inner}${b}`
}

export function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/** Texte libre (message client) : échappé + retours à la ligne conservés. */
export function escMultiline(v: unknown): string {
  return esc(v).replace(/\r?\n/g, "<br>")
}

/** Montants Medusa v2 (unités majeures) : number, string ou BigNumber sérialisé. */
export function num(v: unknown): number {
  if (typeof v === "number") return v
  if (typeof v === "string") return Number(v) || 0
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>
    if (typeof o.numeric === "number") return o.numeric
    if (o.value !== undefined) return Number(o.value) || 0
  }
  return 0
}

export function money(ctx: Ctx, amount: unknown, currency?: string | null): string {
  const value = num(amount)
  const code = (currency || "chf").toUpperCase()
  try {
    // Convention de la Maison (comme le storefront) : montants ronds sans décimales
    const whole = Number.isInteger(value)
    return new Intl.NumberFormat(ctx.intl, {
      style: "currency",
      currency: code,
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    }).format(value)
  } catch {
    return `${code} ${value.toFixed(2)}`
  }
}

export function formatDate(ctx: Ctx, d: unknown): string {
  const date = d ? new Date(String(d)) : new Date()
  if (isNaN(date.getTime())) return String(d ?? "")
  try {
    return new Intl.DateTimeFormat(ctx.intl, { dateStyle: "long", timeZone: "Europe/Zurich" }).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

export function countryName(ctx: Ctx, code?: string | null): string {
  if (!code) return ""
  try {
    const dn = new Intl.DisplayNames([ctx.intl], { type: "region" })
    return dn.of(code.toUpperCase()) ?? code.toUpperCase()
  } catch {
    return code.toUpperCase()
  }
}

export type MailAddress = {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  address_1?: string | null
  address_2?: string | null
  postal_code?: string | null
  city?: string | null
  province?: string | null
  country_code?: string | null
  phone?: string | null
}

export function addressLines(ctx: Ctx, a?: MailAddress | null): string[] {
  if (!a) return []
  const name = [a.first_name, a.last_name].filter(Boolean).join(" ")
  return [
    name,
    a.company,
    a.address_1,
    a.address_2,
    [a.postal_code, a.city].filter(Boolean).join(" "),
    a.province,
    countryName(ctx, a.country_code),
    a.phone,
  ].filter((l): l is string => !!l && String(l).trim().length > 0)
}

export function fullName(a?: { first_name?: string | null; last_name?: string | null } | null) {
  return [a?.first_name, a?.last_name].filter(Boolean).join(" ").trim()
}

/** URL absolue d'une image (/media/... → STOREFRONT_URL + chemin). */
export function absoluteUrl(src?: string | null): string | null {
  if (!src) return null
  if (/^https?:\/\//i.test(src)) return src
  if (src.startsWith("/")) {
    const origin = (process.env.STOREFRONT_URL || "http://localhost:8000").replace(/\/+$/, "")
    return `${origin}${src}`
  }
  return null
}

/* ------------------------------------------------------------------ blocs */

export function eyebrow(ctx: Ctx, label: string): string {
  return `<div style="font-family:${ctx.sans};font-size:11px;line-height:16px;letter-spacing:${ctx.ls(
    2.5
  )};text-transform:uppercase;color:${GREY};padding:0 0 12px;">${esc(label)}</div>`
}

export function paragraph(ctx: Ctx, html: string, opts: { muted?: boolean; size?: number } = {}): string {
  const size = opts.size ?? 15
  return `<p style="margin:0 0 18px;font-family:${ctx.sans};font-size:${size}px;line-height:${Math.round(
    size * 1.65
  )}px;color:${opts.muted ? GREY : INK};">${html}</p>`
}

export function hairline(space = 32): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:${space}px 0 0;"></td></tr><tr><td style="border-top:1px solid ${HAIRLINE};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr><tr><td style="padding:${space}px 0 0;"></td></tr></table>`
}

export function button(ctx: Ctx, href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto 28px;"><tr><td bgcolor="${INK}" align="center" style="background:${INK};text-align:center;mso-padding-alt:16px 36px;"><a class="btn" href="${esc(
    href
  )}" target="_blank" style="display:inline-block;padding:16px 36px;text-align:center;font-family:${ctx.sans};font-size:11px;line-height:16px;letter-spacing:${ctx.ls(
    3
  )};text-transform:uppercase;color:#FFFFFF;text-decoration:none;font-weight:600;">${esc(label)}</a></td></tr></table>`
}

/** Tableau libellé / valeur (récapitulatifs). */
export function keyValues(ctx: Ctx, rows: [string, string][], opts: { strongLast?: boolean } = {}): string {
  const tr = rows
    .map(([k, v], i) => {
      const strong = opts.strongLast && i === rows.length - 1
      const border = strong ? `border-top:1px solid ${HAIRLINE};` : ""
      const pad = strong ? "16px 0 0" : "6px 0"
      return `<tr><td align="${ctx.start}" style="${border}padding:${pad};font-family:${ctx.sans};font-size:${
        strong ? 15 : 14
      }px;line-height:22px;color:${strong ? INK : GREY};${strong ? "font-weight:600;" : ""}">${esc(
        k
      )}</td><td align="${ctx.end}" style="${border}padding:${pad};font-family:${ctx.sans};font-size:${
        strong ? 15 : 14
      }px;line-height:22px;color:${INK};${strong ? "font-weight:600;" : ""}">${v}</td></tr>`
    })
    .join("")
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${tr}</table>`
}

/** Liste verticale label + valeur (récapitulatif de déclaration, etc.). */
export function definitionList(ctx: Ctx, rows: [string, string][]): string {
  return rows
    .filter(([, v]) => v && v.trim())
    .map(
      ([k, v]) =>
        `<div style="padding:0 0 16px;"><div style="font-family:${ctx.sans};font-size:11px;line-height:16px;letter-spacing:${ctx.ls(
          2
        )};text-transform:uppercase;color:${GREY};padding-bottom:4px;">${esc(k)}</div><div style="font-family:${
          ctx.sans
        };font-size:14px;line-height:22px;color:${INK};">${v}</div></div>`
    )
    .join("")
}

/** Encadré filet fin (bloc virement, cadeau…). */
export function box(inner: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${HAIRLINE};"><tr><td class="box" style="padding:28px 28px 12px;">${inner}</td></tr></table>`
}

export function signature(ctx: Ctx): string {
  return paragraph(ctx, `${esc(ctx.s.signoff)}<br>${esc(ctx.s.signature)}`)
}

/* ------------------------------------------------------------------ page */

export function layout(
  ctx: Ctx,
  opts: { title: string; preheader: string; heading: string; body: string }
): string {
  const dir = ctx.rtl ? "rtl" : "ltr"
  return `<!DOCTYPE html>
<html lang="${ctx.intl.split("-u-")[0]}" dir="${dir}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(opts.title)}</title>
<style>
  body{margin:0!important;padding:0!important;background:#FFFFFF;-webkit-text-size-adjust:100%;}
  table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;}
  img{border:0;outline:none;text-decoration:none;display:block;}
  a{color:${INK};}
  @media only screen and (max-width:620px){
    .container{width:100%!important;max-width:100%!important;}
    .px{padding-left:24px!important;padding-right:24px!important;}
    .h1{font-size:24px!important;line-height:32px!important;}
    .thumb,.thumb img{width:56px!important;height:auto!important;}
    .box{padding:22px 18px 8px!important;}
    .stack{display:block!important;width:100%!important;}
    .btn{padding:16px 22px!important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background:#FFFFFF;" dir="${dir}">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:#FFFFFF;">${esc(
    opts.preheader
  )}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="background:#FFFFFF;">
<tr><td align="center" style="padding:40px 0 48px;">
  <table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
    <tr><td class="px" align="center" dir="ltr" style="padding:8px 48px 36px;">
      <div style="font-family:${SERIF};font-size:30px;line-height:34px;letter-spacing:7px;color:${INK};font-weight:400;">DR BURGENER</div>
      <div style="font-family:${SANS};font-size:10px;line-height:14px;letter-spacing:6px;color:${GREY};padding-top:10px;">SWITZERLAND</div>
    </td></tr>
    <tr><td class="px" style="padding:0 48px;"><div style="border-top:1px solid ${HAIRLINE};font-size:0;line-height:0;height:1px;">&nbsp;</div></td></tr>
    <tr><td class="px" align="${ctx.start}" dir="${dir}" style="padding:48px 48px 8px;text-align:${ctx.start};">
      <h1 class="h1" style="margin:0 0 28px;font-family:${ctx.serif};font-size:28px;line-height:36px;font-weight:400;color:${INK};text-align:center;">${esc(
    opts.heading
  )}</h1>
      ${opts.body}
    </td></tr>
    <tr><td class="px" style="padding:24px 48px 0;"><div style="border-top:1px solid ${HAIRLINE};font-size:0;line-height:0;height:1px;">&nbsp;</div></td></tr>
    <tr><td class="px" align="center" dir="${dir}" style="padding:28px 48px 0;font-family:${ctx.sans};font-size:12px;line-height:20px;color:${GREY};text-align:center;">
      ${esc(ctx.s.footerHelp)} <a href="mailto:moments@drburgener.com" style="color:${INK};text-decoration:underline;">moments@drburgener.com</a>
    </td></tr>
    <tr><td class="px" align="center" dir="ltr" style="padding:16px 48px 0;font-family:${SANS};font-size:10px;line-height:18px;letter-spacing:1px;color:${GREY};text-align:center;">
      ${esc(FOOTER_LINE)}
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`
}

/** Texte brut : lignes non vides, séparateurs fins. */
export function textBody(parts: (string | null | undefined | false)[]): string {
  return (
    [
      "DR BURGENER — SWITZERLAND",
      "",
      ...parts.filter((p): p is string => typeof p === "string"),
      "",
      "—",
      FOOTER_LINE,
    ].join("\n") + "\n"
  )
}
