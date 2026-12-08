import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, formatDate } from '~/admin/ui'

export const Route = createFileRoute('/admin/adherents')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  return (
    <CrudManager table="members" title={a.pages.members.title} lead={a.pages.members.lead}
      orderBy={{ column: 'full_name' }} searchKeys={['full_name', 'email', 'phone']}
      defaults={{ category: 'actif', status: 'actif', joined_at: new Date().toISOString().slice(0, 10) }}
      editTitle={(r) => r.full_name}
      columns={[
        { key: 'full_name', label: f.fullName, render: (r) => <><strong>{r.full_name}</strong><br /><span className="text-fg-muted">{[r.email, r.phone].filter(Boolean).join(' · ')}</span></> },
        { key: 'category', label: f.memberCategory, render: (r) => a.options.memberCategory[r.category as 'actif'] },
        { key: 'joined_at', label: f.joinedAt, render: (r) => formatDate(r.joined_at) },
        { key: 'status', label: f.status, render: (r) => <Badge tone={r.status === 'actif' ? 'green' : 'neutral'}>{a.options.memberStatus[r.status as 'actif']}</Badge> },
      ]}
      fields={[
        { name: 'full_name', label: f.fullName, type: 'text', required: true },
        { name: 'email', label: f.email, type: 'email', nullable: true },
        { name: 'phone', label: f.phone, type: 'text', nullable: true },
        { name: 'category', label: f.memberCategory, type: 'select', options: a.options.memberCategory },
        { name: 'joined_at', label: f.joinedAt, type: 'date' },
        { name: 'status', label: f.status, type: 'select', options: a.options.memberStatus },
        { name: 'notes', label: f.notes, type: 'textarea', rows: 3, nullable: true },
      ]} />
  )
}
