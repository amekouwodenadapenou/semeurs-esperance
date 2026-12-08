import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { LegalSection } from '~/components/LegalSection'

export const Route = createFileRoute('/confidentialite')({
  head: pageHead('/confidentialite', (t) => t.legal.privacy.seo),
  component: Privacy,
})

function Privacy() {
  const p = useT().legal.privacy
  return (
    <article className="container-page max-w-3xl py-14 sm:py-20">
      <h1 className="text-4xl font-semibold sm:text-5xl">{p.title}</h1>
      <p className="mb-10 mt-6 text-lg text-fg-muted">{p.intro}</p>
      {p.sections.map((s) => (
        <LegalSection key={s.title} title={s.title}><p>{s.text}</p></LegalSection>
      ))}
    </article>
  )
}
