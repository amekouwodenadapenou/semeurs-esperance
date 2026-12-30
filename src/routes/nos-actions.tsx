import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { getActions } from '~/lib/content'
import { PageHero } from '~/components/ui/Section'
import { Value, withPlaceholders } from '~/components/ui/Placeholder'
import { ButtonLink, HeartIcon } from '~/components/ui/Button'
import { Visual } from '~/components/ActionVisual'
import { PagePhoto } from '~/components/PagePhoto'

export const Route = createFileRoute('/nos-actions')({
  loader: () => getActions(),
  head: pageHead('/nos-actions', (t) => t.actions.seo),
  component: ActionsPage,
})

const tone = {
  education: 'bg-flame-50 text-flame-700',
  water: 'bg-forest-50 text-forest-700',
  advocacy: 'bg-forest-50 text-forest-700',
} as const

function ActionsPage() {
  const items = Route.useLoaderData()
  const t = useT()
  const a = t.actions
  return (
    <>
      <PageHero eyebrow={a.hero.eyebrow} title={a.hero.title} lead={a.hero.lead}
        aside={<PagePhoto name="nos-actions" className="rounded-[var(--radius-card)]" />} />

      {/* Sommaire */}
      <nav aria-label={a.hero.eyebrow} className="container-page pt-10">
        <ul className="flex flex-wrap gap-2">
          {items.map((it) => (
            <li key={it.id}><a href={`#${it.slug}`} className="inline-block rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:border-primary hover:text-primary">{it.title}</a></li>
          ))}
        </ul>
      </nav>

      <div className="container-page space-y-12 py-10 sm:space-y-16 sm:py-14">
        {items.map((it, i) => (
          <section key={it.id} id={it.slug} aria-labelledby={`${it.slug}-titre`} className="scroll-mt-24 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div data-reveal="mask" className={`overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)] ${i % 2 ? 'lg:order-2' : ''}`}>
              <Visual imageUrl={it.image_url} category={it.category} alt={it.title} className="aspect-[16/11] w-full" />
            </div>
            <div data-reveal={i % 2 ? 'left' : 'right'}>
              {it.tag && <span className={`rounded-lg px-3 py-1 text-[0.82rem] font-semibold leading-snug ${tone[it.category]}`}>{it.tag}</span>}
              <h2 id={`${it.slug}-titre`} className="mt-4 text-4xl sm:text-5xl">{it.title}</h2>
              <p className="mt-5 text-lg font-medium text-fg">{it.summary}</p>
              <p className="mt-4 whitespace-pre-line text-lg text-fg-muted">{it.description}</p>
              <ButtonLink to="/faire-un-don" variant="donate" className="mt-8"><HeartIcon /> {a.support}</ButtonLink>
            </div>
          </section>
        ))}
      </div>

      <section className="bg-muted">
        <div data-reveal="stagger" className="container-page section grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <h2 className="text-3xl sm:text-4xl">{a.sdg.title}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="card p-7">
                <p className="font-display text-xl text-flame-700">{a.sdg.odd4}</p>
                <p className="mt-2 text-fg-muted">{a.sdg.odd4Text}</p>
              </div>
              <div className="card p-7">
                <p className="font-display text-xl text-forest-700">{a.sdg.odd6}</p>
                <p className="mt-2 text-fg-muted">{a.sdg.odd6Text}</p>
              </div>
            </div>
          </div>
          <div className="card p-7 lg:mt-[4.5rem]">
            <h2 className="text-2xl">{a.zones.title}</h2>
            <p className="mt-3 text-fg-muted"><Value value={t.settings.zones} /></p>
          </div>
        </div>
      </section>

      <section aria-labelledby="temoignages" className="container-page section">
        <h2 id="temoignages" className="text-3xl sm:text-4xl">{a.testimonials.title}</h2>
        <ul data-reveal="stagger" className="mt-8 grid gap-6 md:grid-cols-2">
          {a.testimonials.items.map((q, i) => (
            <li key={i} className="card p-8">
              <p className="font-display text-xl">« {withPlaceholders(q.quote)} »</p>
              <p className="mt-4 text-fg-muted">— {withPlaceholders(q.author)}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
