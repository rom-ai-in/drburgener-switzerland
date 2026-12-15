import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Suspense } from "react"
import { resolveLocale } from "@lib/i18n/server"
import { I18nProvider } from "@lib/i18n"
import NavigationProgress from "@modules/layout/components/navigation-progress"
import ConsentModeDefaults from "@modules/consent/components/consent-mode-defaults"
import ConsentRoot from "@modules/consent/components/consent-root"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

// Locales rendered right-to-left (Arabic). Extend as needed.
const RTL_PREFIXES = ["ar"]

export default async function RootLayout(props: {
  children: React.ReactNode
}) {
  const locale = await resolveLocale()
  const isRTL = RTL_PREFIXES.some((p) => locale.toLowerCase().startsWith(p))

  return (
    <html lang={locale} dir={isRTL ? "rtl" : "ltr"} data-mode="light">
      <head>
        {/* Consent Mode v2 « refusé » par défaut — rendu seulement si
            NEXT_PUBLIC_GTM_ID est défini (rien en dev / démo). */}
        <ConsentModeDefaults />
        <link rel="ucp" href="/.well-known/ucp" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        {/* Locale-driven lang + direction. Runs synchronously in <head> (before
            first paint) so statically-generated pages (force-static + ISR) still
            honour the visitor's locale cookie — RTL for Arabic, correct lang tag. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )_medusa_locale=([^;]+)/);if(!m)return;var l=decodeURIComponent(m[1]);var e=document.documentElement;e.lang=l;e.dir=(l.toLowerCase().indexOf('ar')===0)?'rtl':'ltr';}catch(x){}})();`,
          }}
        />
        {/* Sans JS (ou IO indisponible) : le système de scroll-reveal ne doit
            jamais masquer le contenu — override de sécurité. */}
        <noscript>
          <style>
            {`[data-reveal], .reveal-stagger > *, [data-fade-img] { opacity: 1 !important; transform: none !important; transition: none !important; }`}
          </style>
        </noscript>
      </head>
      <body className="bg-ivory-paper text-ink font-sans antialiased">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <I18nProvider locale={locale}>
          <ConsentRoot />
          <main className="relative">{props.children}</main>
        </I18nProvider>
      </body>
    </html>
  )
}
