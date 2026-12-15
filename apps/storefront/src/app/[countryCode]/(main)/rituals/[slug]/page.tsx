import {
  EditorialPageTemplate,
  editorialMetadata,
} from "@modules/editorial/templates"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ countryCode: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return editorialMetadata("rituals", slug)
}

export default async function Page({ params }: Props) {
  const { countryCode, slug } = await params
  return (
    <EditorialPageTemplate group="rituals" slug={slug} countryCode={countryCode} />
  )
}
