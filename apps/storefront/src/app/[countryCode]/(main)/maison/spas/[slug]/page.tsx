import { SpaPageTemplate, spaMetadata } from "@modules/editorial/templates/spa-page"

// Locale résolue à la requête (cookie / Accept-Language) comme les autres
// pages éditoriales → rendu dynamique ; slug inconnu → notFound().
export const dynamic = "force-dynamic"

type Props = { params: Promise<{ countryCode: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { countryCode, slug } = await params
  return spaMetadata(countryCode, slug)
}

export default async function Page({ params }: Props) {
  const { countryCode, slug } = await params
  return <SpaPageTemplate countryCode={countryCode} slug={slug} />
}
