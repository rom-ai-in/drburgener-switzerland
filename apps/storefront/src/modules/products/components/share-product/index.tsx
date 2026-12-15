"use client"

import { useEffect, useState } from "react"

import { useT } from "@lib/i18n"

/**
 * Partager la fiche (site actuel : WhatsApp, Facebook, Pinterest, e-mail).
 * Mobile : feuille de partage native (navigator.share). Ailleurs : liens
 * texte + copie du lien avec confirmation annoncée.
 */
export default function ShareProduct({
  title,
  image,
}: {
  title: string
  image?: string | null
}) {
  const t = useT()
  const [url, setUrl] = useState("")
  const [native, setNative] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setUrl(window.location.origin + window.location.pathname)
    setNative(
      typeof navigator.share === "function" &&
        window.matchMedia("(pointer: coarse)").matches
    )
  }, [])

  if (!url) return null

  const enc = encodeURIComponent
  const abs = image && image.startsWith("/") ? window.location.origin + image : image ?? ""
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} — ${url}`)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    {
      name: "Pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${enc(url)}&media=${enc(abs)}&description=${enc(title)}`,
    },
    { name: t("pdp.share.email"), href: `mailto:?subject=${enc(title)}&body=${enc(url)}` },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      /* presse-papiers refusé : rien à faire */
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1" data-testid="pdp-share">
      <span className="t-label">{t("pdp.share.title")}</span>
      {native ? (
        <button
          type="button"
          className="t-link"
          onClick={() => navigator.share({ title, url }).catch(() => undefined)}
        >
          {t("pdp.share.cta")}
        </button>
      ) : (
        <>
          {links.map((l) => (
            <a
              key={l.name}
              href={l.href}
              target={l.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="t-action"
            >
              {l.name}
            </a>
          ))}
          <button type="button" className="t-action" onClick={copy}>
            {copied ? t("pdp.share.copied") : t("pdp.share.copy")}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? t("pdp.share.copied") : ""}
          </span>
        </>
      )}
    </div>
  )
}
