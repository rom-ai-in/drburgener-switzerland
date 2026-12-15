import {
  EditorialIndexTemplate,
  editorialIndexMetadata,
} from "@modules/editorial/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata() {
  return editorialIndexMetadata("journal")
}

export default async function Page() {
  return <EditorialIndexTemplate group="journal" />
}
