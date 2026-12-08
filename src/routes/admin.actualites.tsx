import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, formatDate } from '~/admin/ui'

export const Route = createFileRoute('/admin/actualites')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  return (
    <CrudManager table="news" title={a.pages.news.title} lead={a.pages.news.lead}
      orderBy={{ column: 'published_at', ascending: false }} searchKeys={['title', 'excerpt']}
      defaults={{ kind: 'article', illustration: 'hope', published: true, published_at: new Date().toISOString() }}
      editTitle={(r) => r.title}
      columns={[
        { key: 'published_at', label: f.publishedAt, render: (r) => formatDate(r.published_at) },
        { key: 'title', label: f.title, render: (r) => <strong>{r.title}</strong> },
        { key: 'kind', label: f.kind, render: (r) => <Badge tone={r.kind === 'event' ? 'orange' : 'green'}>{a.options.newsKind[r.kind as 'article']}</Badge> },
        { key: 'published', label: a.common.published, render: (r) => <Badge tone={r.published ? 'green' : 'neutral'}>{r.published ? a.common.yes : a.common.no}</Badge> },
      ]}
      fields={[
        { name: 'title', label: f.title, type: 'text', required: true },
        { name: 'slug', label: f.slug, type: 'text', required: true, help: f.slugHelp },
        { name: 'kind', label: f.kind, type: 'select', options: a.options.newsKind },
        { name: 'event_date', label: f.eventDate, type: 'datetime', nullable: true, hidden: (v) => v.kind !== 'event' },
        { name: 'location', label: f.location, type: 'text', nullable: true, hidden: (v) => v.kind !== 'event' },
        { name: 'excerpt', label: f.excerpt, type: 'textarea', rows: 3 },
        { name: 'body', label: f.body, type: 'textarea', rows: 12 },
        { name: 'image_url', label: f.image, type: 'image', nullable: true },
        { name: 'illustration', label: f.illustration, type: 'select', options: a.options.illustration },
        { name: 'published_at', label: f.publishedAt, type: 'datetime' },
        { name: 'published', label: a.common.published, type: 'checkbox' },
      ]} />
  )
}
