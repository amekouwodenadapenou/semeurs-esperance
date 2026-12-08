import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { seo } from '~/lib/seo'
import { getNewsBySlug } from '~/lib/content'
import { formatDateFr } from '~/lib/dates'
import { Visual } from '~/components/ActionVisual'
import { ArrowIcon } from '~/components/ui/Button'
import { withPlaceholders } from '~/components/ui/Placeholder'
import { SupportBand } from '~/components/layout/SupportBand'

export const Route = createFileRoute('/actualites/$slug')({
  loader: async ({ params }) => {
    const item = await getNewsBySlug({ data: params.slug })
    if (!item) throw notFound()
    return item
  },
  head: ({ loaderData, params }) =>
    loaderData
      ? seo({ title: `${loaderData.title} — Semeurs d'Espérance`, description: loaderData.excerpt, path: `/actualites/${params.slug}`, image: loaderData.image_url ?? undefined })
      : seo({ title: "Actualités — Semeurs d'Espérance" }),
  component: ArticlePage,
})

function ArticlePage() {
  const item = Route.useLoaderData()
  const n = useT().news
  const date = item.kind === 'event' && item.event_date ? item.event_date : item.published_at
  return (
    <>
      <article className="container-page max-w-3xl py-14 sm:py-20">
        <Link to="/actualites" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          <ArrowIcon className="size-4 rotate-180" /> {n.back}
        </Link>
        <p className="mt-8 flex items-center gap-3 text-sm">
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${item.kind === 'event' ? 'bg-flame-50 text-flame-700' : 'bg-forest-50 text-forest-700'}`}>
            {item.kind === 'event' ? n.event : n.article}
          </span>
          <time dateTime={date} className="text-fg-muted">{formatDateFr(date)}</time>
          {item.location && <span className="text-fg-muted">· {item.location}</span>}
        </p>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{item.title}</h1>
        <p className="mt-6 text-xl text-fg-muted">{withPlaceholders(item.excerpt)}</p>
        <div className="mt-10 overflow-hidden rounded-[var(--radius-card)]">
          <Visual imageUrl={item.image_url} illustration={item.illustration} alt="" className="aspect-[16/9] w-full" />
        </div>
        <div className="mt-10 space-y-5 text-lg leading-relaxed">
          {item.body.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{withPlaceholders(p)}</p>)}
        </div>
      </article>
      <SupportBand />
    </>
  )
}
