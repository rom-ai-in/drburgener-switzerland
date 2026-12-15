/**
 * Transport des e-mails :
 *  - RESEND_API_KEY défini → API HTTP Resend (aucune dépendance npm) ;
 *  - sinon → « outbox » fichier : apps/backend/.outbox/<horodatage>-<gabarit>-<langue>.html (+ .json).
 * Un échec d'envoi ne lève jamais d'exception : erreur journalisée + copie dans l'outbox.
 */
import crypto from "crypto"
import fs from "fs/promises"
import path from "path"

export const DEFAULT_FROM = "Dr Burgener Switzerland <moments@drburgener.com>"

type Logger = { info: (m: string) => void; warn: (m: string) => void; error: (m: string) => void }

export type OutgoingEmail = {
  to: string
  from?: string | null
  subject: string
  html: string
  text: string
  template: string
  lang: string
  replyTo?: string | null
}

/** « jean.dupont@example.com » → « je***@example.com » (journaux). */
export function redactEmail(email: string): string {
  const [local, domain] = String(email).split("@")
  if (!domain) return "***"
  return `${local.slice(0, 2)}***@${domain}`
}

export function outboxDir(): string {
  return process.env.MAIL_OUTBOX_DIR || path.resolve(process.cwd(), ".outbox")
}

async function writeOutbox(mail: OutgoingEmail, logger: Logger, note?: string): Promise<string> {
  const dir = outboxDir()
  await fs.mkdir(dir, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, "-")
  const base = `${stamp}-${mail.template}-${mail.lang}-${crypto.randomBytes(3).toString("hex")}`
  const file = path.join(dir, `${base}.html`)
  await fs.writeFile(file, mail.html, "utf8")
  await fs.writeFile(
    path.join(dir, `${base}.json`),
    JSON.stringify(
      {
        to: mail.to,
        from: mail.from || DEFAULT_FROM,
        subject: mail.subject,
        template: mail.template,
        locale: mail.lang,
        created_at: new Date().toISOString(),
        ...(note ? { note } : {}),
        text: mail.text,
      },
      null,
      2
    ),
    "utf8"
  )
  logger.info(`[mail] outbox ${path.basename(file)} to=${redactEmail(mail.to)} subject=${mail.subject}`)
  return base
}

export async function deliver(mail: OutgoingEmail, logger: Logger): Promise<{ id?: string }> {
  const from = mail.from || process.env.MAIL_FROM || DEFAULT_FROM
  const key = process.env.RESEND_API_KEY
  if (!key) {
    try {
      return { id: `outbox:${await writeOutbox({ ...mail, from }, logger)}` }
    } catch (e) {
      logger.error(`[mail] écriture outbox impossible (${mail.template}) : ${(e as Error).message}`)
      return {}
    }
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
        tags: [{ name: "template", value: mail.template.replace(/[^a-zA-Z0-9_-]/g, "_") }],
      }),
      signal: AbortSignal.timeout(15000),
    })
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string }
    if (!res.ok) throw new Error(`HTTP ${res.status} ${body?.message ?? ""}`.trim())
    logger.info(`[mail] resend ${body.id ?? "?"} ${mail.template} to=${redactEmail(mail.to)} subject=${mail.subject}`)
    return { id: body.id }
  } catch (e) {
    logger.error(`[mail] échec Resend (${mail.template}, to=${redactEmail(mail.to)}) : ${(e as Error).message}`)
    try {
      return { id: `outbox:${await writeOutbox({ ...mail, from }, logger, "resend-failed")}` }
    } catch {
      return {}
    }
  }
}
