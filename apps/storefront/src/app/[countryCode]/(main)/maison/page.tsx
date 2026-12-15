import {
  EditorialIndexTemplate,
  editorialIndexMetadata,
} from "@modules/editorial/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata() {
  return editorialIndexMetadata("maison")
}

export default async function Page() {
  return <EditorialIndexTemplate group="maison" />
}
