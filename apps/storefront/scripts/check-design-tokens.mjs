#!/usr/bin/env node
/**
 * Garde-fou du design system Dr Burgener (`pnpm lint:design`).
 *
 * Échoue si le code réintroduit des écarts au système canonique :
 *  - tailles de texte arbitraires (`text-[0.62rem]`, `text-[10px]`…) → échelle nommée
 *  - interlettrage arbitraire (`tracking-[0.2em]`) → tracking-caps-*
 *  - couleurs Tailwind par défaut (`text-red-500`, `bg-gray-100`…) ou hex arbitraires
 *  - points de rupture par défaut (`sm:`, `md:`, `lg:`, `xl:`) → xsmall/small/medium/large
 *  - lien enveloppant un bouton (`<LocalizedClientLink …><Button`) → buttonVariants()
 */
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const ROOT = new URL("../src", import.meta.url).pathname

const RULES = [
  {
    id: "arbitrary-text-size",
    re: /(?<![\w-])text-\[\d*\.?\d+(?:rem|px|em)\]/g,
    hint: "utiliser l'échelle : text-2xs/xs/meta/sm/body/base/…/display-lg",
  },
  {
    id: "arbitrary-tracking",
    re: /(?<![\w-])tracking-\[(?!-0\.01em\])[^\]]+\]/g,
    hint: "utiliser tracking-caps-sm / caps / caps-lg / caps-xl",
  },
  {
    id: "default-palette",
    re: /(?<![\w-])(?:text|bg|border|ring|fill|stroke|from|to|via|divide|outline|accent|decoration|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
    hint: "palette maison : ink/ivory/gold/noir/champagne/hairline + success/danger/info/warning",
  },
  {
    id: "arbitrary-hex",
    re: /(?<![\w-])(?:text|bg|border|ring|fill|stroke)-\[#[0-9a-fA-F]{3,8}\]/g,
    hint: "ajouter la couleur aux tokens du tailwind.config.js",
  },
  {
    id: "default-breakpoint",
    re: /(?<![\w-])(?:sm|md|lg|xl|2xl):(?=[a-z!-])/g,
    hint: "points de rupture canoniques : xsmall: small: medium: large:",
  },
  {
    id: "numeric-z-index",
    re: /(?<![\w-])-?z-(?:\[\d+\]|\d+)(?![\w-])/g,
    hint: "échelle d'empilement nommée : z-raised/dropdown/subnav/float/bottom-bar/header/menu/drawer/modal/lightbox/progress",
  },
  {
    id: "link-wrapping-button",
    re: /<LocalizedClientLink[^>]*>\s*<Button\b/g,
    hint: "HTML invalide (<a><button>) : className={buttonVariants(...)} sur le lien",
  },
]

const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(tsx|ts)$/.test(name) && !p.includes("/lib/i18n/dictionaries/"))
      files.push(p)
  }
}
walk(ROOT)

let total = 0
for (const file of files) {
  const src = readFileSync(file, "utf8")
  for (const rule of RULES) {
    for (const m of src.matchAll(rule.re)) {
      const line = src.slice(0, m.index).split("\n").length
      console.log(`${relative(ROOT, file)}:${line}  [${rule.id}] ${m[0]}  → ${rule.hint}`)
      total++
    }
  }
}

if (total) {
  console.error(`\n✗ ${total} écart(s) au design system.`)
  process.exit(1)
}
console.log(`✓ design system : 0 écart (${files.length} fichiers analysés)`)
