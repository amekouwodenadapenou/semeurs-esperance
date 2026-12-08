import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { format, useT } from '~/i18n'
import { supabase } from '~/lib/supabase'
import { PageTitle, formatMoney } from '~/admin/ui'
import { countPlaceholders, useOverrides } from '~/admin/ContentEditor'

export const Route = createFileRoute('/admin/')({ component: Dashboard })

function Dashboard() {
  const a = useT().admin
  const d = a.dashboard
  const year = new Date().getFullYear()
  const [stats, setStats] = useState<{ messages: number; applications: number; members: number; totals: Record<string, number> } | null>(null)
  const { overrides, loading } = useOverrides()

  useEffect(() => {
    if (!supabase) return
    const sb = supabase
    Promise.all([
      sb.from('messages').select('id', { count: 'exact', head: true }).eq('status', 'nouveau'),
      sb.from('applications').select('id', { count: 'exact', head: true }).eq('status', 'nouveau'),
      sb.from('members').select('id', { count: 'exact', head: true }).eq('status', 'actif'),
      sb.from('payments').select('amount, currency').gte('paid_at', `${year}-01-01`).lte('paid_at', `${year}-12-31`),
    ]).then(([m, ap, mb, p]) => {
      const totals: Record<string, number> = {}
      for (const r of p.data ?? []) totals[r.currency] = (totals[r.currency] ?? 0) + Number(r.amount)
      setStats({ messages: m.count ?? 0, applications: ap.count ?? 0, members: mb.count ?? 0, totals })
    })
  }, [year])

  const cards = [
    { label: d.newMessages, value: stats?.messages, to: '/admin/messages' },
    { label: d.newApplications, value: stats?.applications, to: '/admin/candidatures' },
    { label: d.members, value: stats?.members, to: '/admin/adherents' },
  ] as const
  const totals = stats ? Object.entries(stats.totals) : []
  const missing = loading ? null : countPlaceholders(overrides)

  return (
    <>
      <PageTitle title={d.title} lead={d.welcome} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="rounded-xl border border-line bg-surface p-5 hover:border-primary">
            <p className="text-sm text-fg-muted">{c.label}</p>
            <p className="mt-2 font-display text-4xl">{c.value ?? '…'}</p>
          </Link>
        ))}
        <Link to="/admin/paiements" className="rounded-xl border border-line bg-surface p-5 hover:border-primary">
          <p className="text-sm text-fg-muted">{format(d.yearTotal, { year })}</p>
          <div className="mt-2 font-display text-2xl">
            {!stats ? '…' : totals.length === 0 ? formatMoney(0) : totals.map(([cur, v]) => <p key={cur}>{formatMoney(v, cur)}</p>)}
          </div>
        </Link>
      </div>

      {missing !== null && missing > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-dashed border-flame-500/60 bg-flame-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-flame-700">{d.placeholders}</p>
            <p className="text-sm text-flame-700">{format(d.placeholdersText, { count: missing })}</p>
          </div>
          <Link to="/admin/coordonnees" className="font-semibold text-flame-700 underline">{d.placeholdersLink}</Link>
        </div>
      )}

      <h2 className="mb-3 mt-10 font-display text-xl">{d.quick}</h2>
      <div className="flex flex-wrap gap-3">
        <Link to="/admin/paiements" className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-flame-700">{d.newPayment}</Link>
        <Link to="/admin/actualites" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-900">{d.newNews}</Link>
      </div>
    </>
  )
}
