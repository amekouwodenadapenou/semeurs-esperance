import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge } from '~/admin/ui'

export const Route = createFileRoute('/admin/partenaires')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  return (
    <CrudManager table="partners" title={a.pages.partners.title} lead={a.pages.partners.lead}
      orderBy={{ column: 'sort_order' }} defaults={{ published: true, sort_order: 10 }} editTitle={(r) => r.name}
      columns={[
        { key: 'logo_url', label: f.logo, render: (r) => r.logo_url ? <img src={r.logo_url} alt="" className="h-10 w-20 object-contain" /> : '—' },
        { key: 'name', label: f.name, render: (r) => <strong>{r.name}</strong> },
        { key: 'website', label: f.website },
        { key: 'published', label: a.common.published, render: (r) => <Badge tone={r.published ? 'green' : 'neutral'}>{r.published ? a.common.yes : a.common.no}</Badge> },
      ]}
      fields={[
        { name: 'name', label: f.name, type: 'text', required: true },
        { name: 'description', label: f.description, type: 'textarea', rows: 3, nullable: true },
        { name: 'logo_url', label: f.logo, type: 'image', nullable: true },
        { name: 'website', label: f.website, type: 'text', nullable: true, help: 'https://…' },
        { name: 'sort_order', label: a.common.order, type: 'number' },
        { name: 'published', label: a.common.published, type: 'checkbox' },
      ]} />
  )
}
