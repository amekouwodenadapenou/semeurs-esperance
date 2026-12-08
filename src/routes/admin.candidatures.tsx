import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { supabase } from '~/lib/supabase'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, Btn, formatDate } from '~/admin/ui'

export const Route = createFileRoute('/admin/candidatures')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  const p = a.pages.applications
  const tone = { nouveau: 'orange', 'contacté': 'aqua', 'accepté': 'green', 'refusé': 'neutral' } as const
  return (
    <CrudManager table="applications" title={p.title} lead={p.lead}
      orderBy={{ column: 'created_at', ascending: false }} canCreate={false}
      searchKeys={['first_name', 'last_name', 'email', 'city']} editTitle={(r) => `${r.first_name} ${r.last_name}`}
      rowActions={(r, reload) => r.status !== 'accepté' && (
        <Btn small tone="primary" onClick={async () => {
          if (!supabase) return
          const { error } = await supabase.from('members').insert({
            full_name: `${r.first_name} ${r.last_name}`, email: r.email, phone: r.phone,
            category: r.category ?? 'actif',
            notes: r.kind === 'benevole' ? 'Bénévole' : null,
          })
          if (error) return window.alert(`${a.common.error} ${error.message}`)
          await supabase.from('applications').update({ status: 'accepté' }).eq('id', r.id)
          window.alert(p.converted)
          reload()
        }}>{p.toMember}</Btn>
      )}
      columns={[
        { key: 'created_at', label: f.date, render: (r) => formatDate(r.created_at, true) },
        { key: 'name', label: f.name, render: (r) => <><strong>{r.first_name} {r.last_name}</strong><br /><span className="text-fg-muted">{r.email}{r.phone ? ` · ${r.phone}` : ''}</span></> },
        { key: 'kind', label: f.kind, render: (r) => <>{a.options.applicationKind[r.kind as 'membre']}{r.category ? ` (${a.options.applicationCategory[r.category as 'actif']})` : ''}</> },
        { key: 'interests', label: f.interests, render: (r) => (r.interests ?? []).join(', ') || '—' },
        { key: 'status', label: f.status, render: (r) => <Badge tone={tone[r.status as 'nouveau']}>{a.options.applicationStatus[r.status as 'nouveau']}</Badge> },
      ]}
      fields={[
        { name: 'kind', label: f.kind, type: 'select', options: a.options.applicationKind },
        { name: 'category', label: f.memberCategory, type: 'select', options: a.options.applicationCategory, nullable: true },
        { name: 'first_name', label: f.firstName, type: 'text', required: true },
        { name: 'last_name', label: f.lastName, type: 'text', required: true },
        { name: 'email', label: f.email, type: 'email', required: true },
        { name: 'phone', label: f.phone, type: 'text', nullable: true },
        { name: 'city', label: f.city, type: 'text', nullable: true },
        { name: 'interests', label: f.interests, type: 'tags' },
        { name: 'availability', label: f.availability, type: 'text', nullable: true },
        { name: 'message', label: f.message, type: 'textarea', nullable: true },
        { name: 'status', label: f.status, type: 'select', options: a.options.applicationStatus },
      ]} />
  )
}
