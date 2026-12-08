import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, formatDate } from '~/admin/ui'

export const Route = createFileRoute('/admin/messages')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  const tone = { nouveau: 'orange', lu: 'aqua', 'traité': 'green' } as const
  return (
    <CrudManager table="messages" title={a.pages.messages.title} lead={a.pages.messages.lead}
      orderBy={{ column: 'created_at', ascending: false }} canCreate={false}
      searchKeys={['name', 'email', 'subject', 'message']} editTitle={(r) => r.subject}
      rowActions={(r) => (
        <a className="inline-flex h-8 items-center rounded-lg border border-line px-2.5 text-xs font-semibold hover:border-primary hover:text-primary"
          href={`mailto:${r.email}?subject=${encodeURIComponent(`Re: ${r.subject}`)}`}>{a.pages.messages.reply}</a>
      )}
      columns={[
        { key: 'created_at', label: f.date, render: (r) => formatDate(r.created_at, true) },
        { key: 'name', label: f.name, render: (r) => <><strong>{r.name}</strong><br /><span className="text-fg-muted">{r.email}</span></> },
        { key: 'subject', label: f.subject, render: (r) => <><span className="font-medium">{r.subject}</span><p className="line-clamp-2 max-w-md text-fg-muted">{r.message}</p></> },
        { key: 'status', label: f.status, render: (r) => <Badge tone={tone[r.status as 'lu']}>{a.options.messageStatus[r.status as 'lu']}</Badge> },
      ]}
      fields={[
        { name: 'name', label: f.name, type: 'readonly' },
        { name: 'email', label: f.email, type: 'readonly' },
        { name: 'subject', label: f.subject, type: 'readonly' },
        { name: 'message', label: f.message, type: 'readonly', rows: 10 },
        { name: 'status', label: f.status, type: 'select', options: a.options.messageStatus },
      ]} />
  )
}
