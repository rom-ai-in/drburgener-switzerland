const path = require("path")

module.exports = {
  darkMode: "class",
  // styles :hover réservés aux appareils qui survolent vraiment (pas de
  // survol « collé » après un tap sur mobile/tablette)
  future: { hoverOnlyWhenSupported: true },
  presets: [require("@medusajs/ui-preset")],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/modules/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    // Points de rupture canoniques UNIQUES (pas de sm/md/lg Tailwind par défaut)
    screens: {
      "2xsmall": "320px",
      xsmall: "512px",
      small: "1024px",
      medium: "1280px",
      large: "1440px",
      xlarge: "1680px",
      "2xlarge": "1920px",
    },
    extend: {
      // Échelle d'empilement canonique — une couche = un rôle. Ne jamais
      // utiliser de z-index numérique dans les composants.
      // (Un ancêtre sticky/transform/filter enferme le z-index : les barres
      // fixes passent par un portail sur <body>.)
      zIndex: {
        raised: "10", // éléments posés sur une carte (ajout rapide, flèches)
        dropdown: "20", // listes déroulantes inline
        subnav: "30", // barre collante de page (compte + tri)
        float: "40", // éléments flottants (pastille livraison offerte)
        "bottom-bar": "45", // barre d'achat fixée en bas
        header: "50", // en-tête collant + méga-menus
        menu: "60", // menu mobile plein écran
        drawer: "70", // tiroir panier
        modal: "75", // modales, recherche
        lightbox: "90", // filtres plein écran, visionneuse
        progress: "100", // filet de navigation
      },
      transitionProperty: {
        width: "width margin",
        height: "height",
        bg: "background-color",
        display: "display opacity",
        visibility: "visibility",
        padding: "padding-top padding-right padding-bottom padding-left",
      },
      transitionTimingFunction: {
        // Courbe Apple : départ franc, settle très doux.
        luxury: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      colors: {
        grey: {
          0: "#FFFFFF",
          5: "#F9FAFB",
          10: "#F3F4F6",
          20: "#E5E7EB",
          30: "#D1D5DB",
          40: "#9CA3AF",
          50: "#6B7280",
          60: "#4B5563",
          70: "#374151",
          80: "#1F2937",
          90: "#111827",
        },
        // Palette canonique LV — blanc + gris neutres uniquement (aucune teinte
        // chaude). Contrastes WCAG AA sur blanc / ivory / deep :
        // ink 17:1 · ink-soft 8.9:1 · gold-deep 6.9:1 · ink-muted 5.3:1 (4.7 sur deep)
        // Noms historiques conservés (ivory/gold/champagne) pour ne rien casser :
        // « gold » = gris d'accent, « ivory » = fonds blanc / gris clair.
        ivory: { DEFAULT: "#F6F6F6", deep: "#F0F0F0", paper: "#FFFFFF" },
        ink: { DEFAULT: "#171717", soft: "#4A4A4A", muted: "#6B6B6B" },
        gold: { DEFAULT: "#9A9A9A", deep: "#5A5A5A", soft: "#C8C8C8" },
        // États (messages formulaires, statuts commande) — tons sourds maison
        success: { DEFAULT: "#41563F", bg: "#E9EFE6" },
        danger: { DEFAULT: "#8A3D31", bg: "#F5E8E5" },
        info: { DEFAULT: "#3C4F69", bg: "#E7ECF3" },
        warning: { DEFAULT: "#8A5C34", bg: "#F4EBE1" },
        noir: { DEFAULT: "#111111", soft: "#1E1E1E" },
        champagne: "#E8E8E8",
        hairline: "#E5E5E5",
      },
      borderRadius: {
        none: "0px",
        soft: "2px",
        base: "4px",
        rounded: "8px",
        large: "16px",
        circle: "9999px",
      },
      maxWidth: {
        "8xl": "100rem",
      },
      // Échelle typographique canonique (aucune taille arbitraire dans le code)
      // 2xs 11 · xs 12 · meta 13 · sm 14 · body 15 · base 16 · lg 18 · xl 20
      // 2xl 24 · title 28 · 3xl 32 · 4xl 36 · display-sm 40 · display 44
      // 5xl 48 · display-lg 52 · 6xl 60
      fontSize: {
        // wordmark = sous-ligne du logo et pastille compteur (lockup, hors texte courant)
        wordmark: ["0.5625rem", { lineHeight: "1" }],
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
        meta: ["0.8125rem", { lineHeight: "1.25rem" }],
        body: ["0.9375rem", { lineHeight: "1.6" }],
        title: ["1.75rem", { lineHeight: "1.2" }],
        "3xl": "2rem",
        "display-sm": ["2.5rem", { lineHeight: "1.08" }],
        display: ["2.75rem", { lineHeight: "1.08" }],
        "display-lg": ["3.25rem", { lineHeight: "1.05" }],
      },
      // Interlettrage canonique des capitales
      letterSpacing: {
        "caps-sm": "0.14em",
        caps: "0.18em",
        "caps-lg": "0.24em",
        "caps-xl": "0.32em",
      },
      transitionDuration: {
        250: "250ms",
        400: "400ms",
        600: "600ms",
        900: "900ms",
      },
      fontFamily: {
        sans: [
          "Jost",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Ubuntu",
          "sans-serif",
        ],
        serif: [
          "Cormorant Garamond",
          "Times New Roman",
          "serif",
        ],
        display: [
          "Cormorant Garamond",
          "Times New Roman",
          "serif",
        ],
      },
      keyframes: {
        "overlay-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "page-in": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        ring: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "fade-in-right": {
          "0%": {
            opacity: "0",
            transform: "translateX(10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateX(0)",
          },
        },
        "fade-in-top": {
          "0%": {
            opacity: "0",
            transform: "translateY(-10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "fade-out-top": {
          "0%": {
            height: "100%",
          },
          "99%": {
            height: "0",
          },
          "100%": {
            visibility: "hidden",
          },
        },
        "accordion-slide-up": {
          "0%": {
            height: "var(--radix-accordion-content-height)",
            opacity: "1",
          },
          "100%": {
            height: "0",
            opacity: "0",
          },
        },
        "accordion-slide-down": {
          "0%": {
            "min-height": "0",
            "max-height": "0",
            opacity: "0",
          },
          "100%": {
            "min-height": "var(--radix-accordion-content-height)",
            "max-height": "none",
            opacity: "1",
          },
        },
        enter: {
          "0%": { transform: "scale(0.9)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        leave: {
          "0%": { transform: "scale(1)", opacity: 1 },
          "100%": { transform: "scale(0.9)", opacity: 0 },
        },
        "slide-in": {
          "0%": { transform: "translateY(-100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        // Stagger mobile : chaque item monte en fondu (menu plein écran).
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "overlay-in": "overlay-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) backwards",
        "page-in": "page-in 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards",
        ring: "ring 2.2s cubic-bezier(0.5, 0, 0.5, 1) infinite",
        "fade-in-right":
          "fade-in-right 0.3s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-in-top": "fade-in-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-out-top":
          "fade-out-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "accordion-open":
          "accordion-slide-down 400ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "accordion-close":
          "accordion-slide-up 300ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
        enter: "enter 200ms ease-out",
        "slide-in": "slide-in 1.2s cubic-bezier(.41,.73,.51,1.02)",
        leave: "leave 150ms ease-in forwards",
        "fade-up": "fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-radix")()],
}
