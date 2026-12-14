import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "404 | Dr Burgener Switzerland",
}

/**
 * 404 racine — hors du layout [countryCode] : chaînes FR statiques
 * (pas de locale garantie ici), tokens luxe.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col items-center justify-center gap-6 bg-ivory px-8">
      <p className="font-display text-6xl font-light text-gold-soft">404</p>
      <h1 className="font-display text-3xl font-light text-ink">
        Page introuvable
      </h1>
      <p className="max-w-md text-center text-sm leading-relaxed text-ink-soft">
        La page que vous avez tentée d'accéder n'existe pas.
      </p>
      <Link
        href="/"
        className="border-b border-ink pb-1 text-[0.7rem] uppercase tracking-[0.25em] text-ink transition-colors duration-200 hover:border-gold-soft hover:text-gold-deep"
      >
        Retourner à l'accueil
      </Link>
    </div>
  )
}