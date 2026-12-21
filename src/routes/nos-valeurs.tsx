import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { PageHero, SectionHeader } from '~/components/ui/Section'
import { SupportBand } from '~/components/layout/SupportBand'
import { CommunityIllustration } from '~/components/illustrations'

export const Route = createFileRoute('/nos-valeurs')({
  head: pageHead('/nos-valeurs', (t) => t.values.seo),
  component: ValuesPage,
})

function ValuesPage() {
  const v = useT().values
  const virtues = [
    { d: v.virtues.faith, cls: 'bg-flame-300/40', mark: '✝' },
    { d: v.virtues.hope, cls: 'bg-forest-100', mark: '☀' },
    { d: v.virtues.charity, cls: 'bg-flame-100', mark: '♥' },
  ]
  return (
    <>
      <PageHero eyebrow={v.hero.eyebrow} title={v.hero.title} lead={v.hero.lead}
        aside={<CommunityIllustration className="h-auto w-full rounded-[var(--radius-card)]" />} />

      <section className="container-page section">
        <blockquote className="mx-auto max-w-3xl text-center">
          <p className="font-display text-3xl leading-tight sm:text-4xl">{v.hero.quote}</p>
          <footer className="mt-4 text-fg-muted">— {v.hero.ref}</footer>
        </blockquote>
        <ul className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-3">
          {virtues.map(({ d, cls, mark }) => (
            <li key={d.title} className="card p-8 sm:p-10">
              <span className={`grid size-14 place-items-center rounded-full text-2xl text-ink ${cls}`} aria-hidden="true">{mark}</span>
              <h2 className="mt-6 text-3xl">{d.title}</h2>
              <p className="mt-4 text-fg-muted">{d.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="devise" className="bg-forest-700 text-white">
        <div className="container-page section">
          <p className="eyebrow !text-flame-300">{v.motto.eyebrow}</p>
          <h2 id="devise" className="mt-3 text-4xl !text-white sm:text-6xl">{v.motto.title}</h2>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{v.motto.intro}</p>
          <ol className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-3">
            {v.motto.items.map((it, i) => (
              <li key={it.title} className="rounded-[var(--radius-card)] bg-white/8 p-8 ring-1 ring-white/15">
                <span className="font-display text-5xl text-flame-300">{i + 1}</span>
                <h3 className="mt-4 text-2xl !text-white">{it.title}</h3>
                <p className="mt-3 text-white/80">{it.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="statuts" className="container-page section">
        <SectionHeader id="statuts" eyebrow={v.statutes.eyebrow} title={v.statutes.title} text={v.statutes.intro} />
        <ul className="mt-8 sm:mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {v.statutes.items.map((it) => (
            <li key={it.title} className="rounded-[var(--radius-card)] border border-forest-300 bg-forest-50 p-6">
              <h3 className="text-xl">{it.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{it.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 sm:mt-10 rounded-[var(--radius-card)] bg-muted p-8 sm:p-10">
          <h2 className="text-2xl">{v.openness.title}</h2>
          <p className="mt-3 max-w-3xl text-lg text-fg-muted">{v.openness.text}</p>
        </div>
      </section>
      <SupportBand />
    </>
  )
}
