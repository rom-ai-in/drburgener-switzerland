import type { Metadata } from "next"

import { getEditorial } from "@lib/content/editorial"
import ConsultationQuiz from "@modules/editorial/components/consultation-quiz"
import { ritualStepHandles } from "@modules/editorial/ritual-handles"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getEditorial()
  return {
    title: content.consultation.metaTitle,
    description: content.consultation.metaDescription,
  }
}

export default async function ConsultationPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string | string[] }>
}) {
  const { result } = await searchParams
  const { content } = await getEditorial()
  const quiz = content.consultation
  const rituals = Object.fromEntries(
    Object.entries(content.rituals).map(([slug, r]) => [
      slug,
      { title: r.title, intro: r.intro, hero: r.hero, handles: ritualStepHandles(r) },
    ])
  )
  return (
    <div className="bg-ivory-paper" data-testid="consultation-page">
      <header className="content-container page-header flex flex-col items-center text-center">
        <p className="t-eyebrow">{quiz.eyebrow}</p>
        <h1 className="t-page-title mt-4 max-w-3xl text-balance">{quiz.title}</h1>
        <p className="t-body mt-6 max-w-[640px]">{quiz.intro}</p>
      </header>
      <section className="content-container pb-24 small:pb-32">
        <ConsultationQuiz
          quiz={quiz}
          rituals={rituals}
          discoverLabel={content.labels.discover}
          initialResult={typeof result === "string" ? result : undefined}
        />
      </section>
    </div>
  )
}
