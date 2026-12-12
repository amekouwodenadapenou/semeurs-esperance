import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { getNews } from '~/lib/content'
import { nextGeneralAssembly, formatDateFr } from '~/lib/dates'
import { PageHero } from '~/components/ui/Section'
import { Value } from '~/components/ui/Placeholder'
import { NewsCard } from '~/components/NewsCard'
import { SupportBand } from '~/components/layout/SupportBand'
import { CommunityIllustration } from '~/components/illustrations'

export const Route = createFileRoute('/actualites/')({
  loader: () => getNews({ data: undefined }),
  head: pageHead('/actualites', (t) => t.news.seo),
  component: NewsPage,
})

function NewsPage() {
  const items = Route.useLoaderData()
  const t = useT()
  const n = t.news
  const ag = nextGeneralAssembly()
  return (
    <>
      <PageHero eyebrow={n.hero.eyebrow} title={n.hero.title} lead={n.hero.lead} />

      <section id="assemblee" aria-labelledby="ag-titre" className="container-page scroll-mt-24 pt-10 sm:pt-14">
        <div className="grid overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-card)] ring-1 ring-line md:grid-cols-[1fr_1.3fr]">
          <CommunityIllustration className="h-full w-full object-cover" />
          <div className="p-8 sm:p-10">
            <span className="rounded-full bg-flame-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-flame-700">{n.assembly.badge}</span>
            <h2 id="ag-titre" className="mt-4 text-3xl sm:text-4xl">{n.assembly.title}</h2>
            <p className="mt-4 text-lg text-fg-muted">{n.assembly.text}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              <div><dt className="text-sm font-semibold text-primary">{n.assembly.next}</dt><dd className="mt-1 font-display text-lg"><time dateTime={ag.toISOString()}>{formatDateFr(ag)}</time></dd></div>
              <div><dt className="text-sm font-semibold text-primary">{n.assembly.location}</dt><dd className="mt-1"><Value value={t.settings.assembly.location} /></dd></div>
              <div><dt className="text-sm font-semibold text-primary">{n.assembly.time}</dt><dd className="mt-1"><Value value={t.settings.assembly.time} /></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="articles" className="container-page section">
        <h2 id="articles" className="text-3xl sm:text-4xl">{n.list}</h2>
        {items.length === 0 ? (
          <p className="mt-6 text-fg-muted">{n.empty}</p>
        ) : (
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((it) => <li key={it.id}><NewsCard item={it} /></li>)}
          </ul>
        )}
      </section>
      <SupportBand />
    </>
  )
}
