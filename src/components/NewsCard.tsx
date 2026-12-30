import { Link } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { formatDateFr } from '~/lib/dates'
import type { NewsItem } from '~/lib/types'
import { withPlaceholders } from '~/components/ui/Placeholder'
import { Visual } from './ActionVisual'

export function NewsCard({ item }: { item: NewsItem }) {
  const n = useT().news
  const isAssembly = item.id === 'assemblee-generale'
  const date = item.kind === 'event' && item.event_date ? item.event_date : item.published_at
  const body = (
    <>
      <div className="card-media"><Visual imageUrl={item.image_url} illustration={item.illustration} newsSlug={item.slug} /></div>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center gap-3 text-sm">
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${item.kind === 'event' ? 'bg-flame-50 text-flame-700' : 'bg-forest-50 text-forest-700'}`}>
            {item.kind === 'event' ? n.event : n.article}
          </span>
          <time dateTime={date} className="text-fg-muted">{formatDateFr(date)}</time>
        </div>
        <h3 className="mt-4 text-xl transition-colors duration-300 group-hover:text-primary">{item.title}</h3>
        <p className="mt-3 flex-1 text-fg-muted">{withPlaceholders(item.excerpt)}</p>
      </div>
    </>
  )
  const cls = 'card card-hover group flex h-full flex-col overflow-hidden'
  return isAssembly ? (
    <Link to="/actualites" hash="assemblee" className={cls}>{body}</Link>
  ) : (
    <Link to="/actualites/$slug" params={{ slug: item.slug }} className={cls}>{body}</Link>
  )
}
