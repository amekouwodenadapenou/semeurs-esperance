import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, formatDate } from '~/admin/ui'

export const Route = createFileRoute('/admin/projets')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  const cats = a.options.projectCategory
  return (
    <CrudManager table="projects" title={a.pages.projects.title} lead={a.pages.projects.lead}
      orderBy={{ column: 'sort_order' }} searchKeys={['title', 'location']}
      defaults={{ category: 'education', published: true, sort_order: 10 }}
      editTitle={(r) => r.title || a.pages.projects.title}
      columns={[
        { key: 'image_url', label: f.image, render: (r) => r.image_url ? <img src={r.image_url} alt="" className="h-14 w-20 rounded-md object-cover" /> : '—' },
        { key: 'title', label: f.title },
        { key: 'category', label: f.category, render: (r) => <Badge tone="green">{cats[r.category as keyof typeof cats] ?? r.category}</Badge> },
        { key: 'completed_on', label: f.completedOn, render: (r) => r.completed_on ? formatDate(r.completed_on) : '—' },
        { key: 'published', label: a.common.published, render: (r) => <Badge tone={r.published ? 'green' : 'neutral'}>{r.published ? a.common.yes : a.common.no}</Badge> },
      ]}
      fields={[
        { name: 'title', label: f.title, type: 'text', required: true },
        { name: 'category', label: f.category, type: 'select', options: cats },
        { name: 'location', label: f.location, type: 'text', nullable: true },
        { name: 'completed_on', label: f.completedOn, type: 'date', nullable: true },
        { name: 'beneficiaries', label: f.beneficiaries, type: 'text', nullable: true },
        { name: 'summary', label: f.summary, type: 'text', nullable: true },
        { name: 'description', label: f.description, type: 'textarea', nullable: true },
        { name: 'image_url', label: f.image, type: 'image', nullable: true },
        { name: 'sort_order', label: a.common.order, type: 'number' },
        { name: 'published', label: a.common.published, type: 'checkbox' },
      ]} />
  )
}
