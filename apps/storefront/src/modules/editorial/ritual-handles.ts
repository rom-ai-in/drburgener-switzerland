import type { EditorialPage } from "@lib/content/editorial/types"

/** Handles produits des étapes d'un rituel (ordre des étapes, sans doublon). */
export function ritualStepHandles(page: Pick<EditorialPage, "sections"> | undefined): string[] {
  if (!page) return []
  const out: string[] = []
  for (const s of page.sections ?? []) {
    for (const st of s.steps ?? []) {
      if (st.productHandle && !out.includes(st.productHandle)) out.push(st.productHandle)
    }
  }
  return out
}
