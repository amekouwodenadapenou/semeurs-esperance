import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge } from '~/admin/ui'

export const Route = createFileRoute('/admin/actions')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  return (
    <CrudManager table="actions" title={a.pages.actions.title} lead={a.pages.actions.lead}
      orderBy={{ column: 'sort_order' }} searchKeys={['title', 'summary']}
      defaults={{ category: 'education', published: true, sort_order: 10 }}
      editTitle={(r) => r.title}
      columns={[
        { key: 'image_url', label: f.image, render: (r) => r.image_url ? <img src={r.image_url} alt="" className="size-12 rounded object-cover" /> : '—' },
        { key: 'title', label: f.title, render: (r) => <strong>{r.title}</strong> },
        { key: 'category', label: f.category, render: (r) => a.options.actionCategory[r.category as 'education'] },
        { key: 'published', label: a.common.published, render: (r) => <Badge tone={r.published ? 'green' : 'neutral'}>{r.published ? a.common.yes : a.common.no}</Badge> },
        { key: 'sort_order', label: a.common.order },
      ]}
      fields={[
        { name: 'title', label: f.title, type: 'text', required: true },
        { name: 'slug', label: f.slug, type: 'text', required: true, help: f.slugHelp },
        { name: 'category', label: f.category, type: 'select', options: a.options.actionCategory, required: true },
        { name: 'tag', label: f.tag, type: 'text', nullable: true },
        { name: 'summary', label: f.summary, type: 'textarea', rows: 3 },
        { name: 'description', label: f.description, type: 'textarea', rows: 8 },
        { name: 'image_url', label: f.image, type: 'image', nullable: true },
        { name: 'sort_order', label: a.common.order, type: 'number' },
        { name: 'published', label: a.common.published, type: 'checkbox' },
      ]} />
  )
}
