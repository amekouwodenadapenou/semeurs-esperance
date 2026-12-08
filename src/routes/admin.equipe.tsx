import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge } from '~/admin/ui'

export const Route = createFileRoute('/admin/equipe')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  return (
    <CrudManager table="team_members" title={a.pages.team.title} lead={a.pages.team.lead}
      orderBy={{ column: 'sort_order' }} defaults={{ published: true, sort_order: 10 }} editTitle={(r) => r.name}
      columns={[
        { key: 'photo_url', label: f.photo, render: (r) => r.photo_url ? <img src={r.photo_url} alt="" className="size-12 rounded-full object-cover" /> : '—' },
        { key: 'name', label: f.name, render: (r) => <strong>{r.name}</strong> },
        { key: 'role', label: f.role },
        { key: 'published', label: a.common.published, render: (r) => <Badge tone={r.published ? 'green' : 'neutral'}>{r.published ? a.common.yes : a.common.no}</Badge> },
        { key: 'sort_order', label: a.common.order },
      ]}
      fields={[
        { name: 'name', label: f.name, type: 'text', required: true },
        { name: 'role', label: f.role, type: 'text', required: true },
        { name: 'photo_url', label: f.photo, type: 'image', nullable: true },
        { name: 'sort_order', label: a.common.order, type: 'number' },
        { name: 'published', label: a.common.published, type: 'checkbox' },
      ]} />
  )
}
