"use client"

import {
  loadStripe,
  type Appearance,
  type CssFontSource,
  type Stripe,
  type StripeElementLocale,
} from "@stripe/stripe-js"

/**
 * Stripe côté navigateur — un seul `loadStripe` par configuration, thème
 * Elements aux couleurs de la Maison (noir / blanc / gris, angles nets,
 * Jost), locale du site.
 */

export const STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_KEY || ""

const stripePromises = new Map<string, Promise<Stripe | null>>()

export const getStripePromise = (key: string, stripeAccount?: string) => {
  const cacheKey = `${key}:${stripeAccount ?? ""}`
  if (!stripePromises.has(cacheKey)) {
    stripePromises.set(
      cacheKey,
      // Clé invalide / réseau coupé : jamais d'exception non gérée — null
      // = Stripe indisponible, les composants restent masqués.
      loadStripe(key, stripeAccount ? { stripeAccount } : undefined).catch(
        () => null
      )
    )
  }
  return stripePromises.get(cacheKey)!
}

// Tokens tailwind.config.js (ink / hairline / noir / danger) — Stripe Elements
// vit dans une iframe : les classes du site n'y entrent pas.
const INK = "#171717"
const INK_SOFT = "#4A4A4A"
const INK_MUTED = "#6B6B6B"
const HAIRLINE = "#E5E5E5"
const NOIR = "#111111"
const DANGER = "#8A3D31"
const FONT = 'Jost, "Helvetica Neue", Arial, sans-serif'

export const stripeFonts: CssFontSource[] = [
  {
    cssSrc:
      "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap",
  },
]

export const stripeAppearance: Appearance = {
  theme: "stripe",
  labels: "above",
  variables: {
    colorPrimary: NOIR,
    colorBackground: "#FFFFFF",
    colorText: INK,
    colorTextSecondary: INK_SOFT,
    colorTextPlaceholder: INK_MUTED,
    colorDanger: DANGER,
    colorIcon: INK_SOFT,
    fontFamily: FONT,
    fontSizeBase: "15px",
    fontWeightNormal: "400",
    borderRadius: "0px",
    spacingUnit: "4px",
    focusBoxShadow: "none",
    focusOutline: `1px solid ${INK}`,
  },
  rules: {
    ".Input": {
      border: `1px solid ${HAIRLINE}`,
      boxShadow: "none",
      padding: "12px 14px",
    },
    ".Input:focus": { borderColor: INK, boxShadow: "none" },
    ".Input--invalid": { borderColor: DANGER, boxShadow: "none" },
    ".Label": {
      fontSize: "11px",
      fontWeight: "500",
      letterSpacing: "0.14em",
      textTransform: "uppercase",
      color: INK_SOFT,
    },
    ".Tab, .AccordionItem, .PickerItem": {
      border: `1px solid ${HAIRLINE}`,
      boxShadow: "none",
    },
    ".Tab--selected, .PickerItem--selected": {
      borderColor: INK,
      boxShadow: "none",
    },
    ".Tab:focus, .AccordionItem:focus-within": { boxShadow: "none" },
    ".Error": { fontSize: "13px" },
  },
}

const STRIPE_LOCALES = new Set([
  "ar", "de", "en", "es", "fr", "it", "ja", "ko", "pt", "zh",
])

/** Locale BCP-47 du site → locale Stripe Elements (« fr-FR » → « fr »). */
export const toStripeLocale = (locale?: string | null): StripeElementLocale => {
  const base = (locale ?? "en").split("-")[0].toLowerCase()
  return (STRIPE_LOCALES.has(base) ? base : "auto") as StripeElementLocale
}

/** Montant Medusa (unités majeures) → unités mineures Stripe. */
const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd", "clp", "pyg", "xaf", "xof", "bif", "djf", "gnf", "kmf", "mga", "rwf", "xpf", "vuv"])
export const toStripeAmount = (amount: number | null | undefined, currency: string) =>
  Math.round((amount ?? 0) * (ZERO_DECIMAL.has(currency.toLowerCase()) ? 1 : 100))
