import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { format, useT } from '~/i18n'
import { supabase } from '~/lib/supabase'
import { generateReceipt } from '~/lib/receipts'
import { useSession } from '~/admin/session'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, Btn, formatDate, formatMoney, inputCls } from '~/admin/ui'
import type { Payment } from '~/lib/types'

export const Route = createFileRoute('/admin/paiements')({ component: Page })

const CURRENCIES = { FCFA: 'FCFA', EUR: 'EUR', USD: 'USD' }

function csvCell(v: unknown) {
  const s = String(v ?? '')
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function Page() {
  const a = useT().admin
  const p = a.payments
  const f = a.fields
  const session = useSession()
  const thisYear = new Date().getFullYear()
  const [year, setYear] = useState(thisYear)
  const [rows, setRows] = useState<Payment[]>([])
  const [members, setMembers] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  useEffect(() => {
    supabase?.from('members').select('id, full_name').order('full_name').then(({ data }) =>
      setMembers(Object.fromEntries((data ?? []).map((m) => [m.id, m.full_name]))))
  }, [])

  const totals = useMemo(() => {
    const t: Record<string, number> = {}
    for (const r of rows) t[r.currency] = (t[r.currency] ?? 0) + Number(r.amount)
    return t
  }, [rows])

  function describe(res: Awaited<ReturnType<typeof generateReceipt>>, email?: string | null) {
    if (!res.ok) return `${a.common.error} ${res.error}`
    const parts = [format(p.generated, { number: res.number ?? '' })]
    if (res.emailed) parts.push(format(p.emailOk, { email: email ?? '' }))
    else if (res.emailSkipped)
      parts.push(format(p.emailSkipped, { reason: res.emailSkipped === 'noEmail' ? p.noEmail : res.emailSkipped === 'noEmailService' ? p.noEmailService : res.emailSkipped }))
    return parts.join(' ')
  }

  async function runReceipt(row: Payment, sendEmail: boolean, reload?: () => void) {
    setBusy(row.id); setNote(null)
    const res = await generateReceipt({ data: { paymentId: row.id, accessToken: session.access_token, sendEmail } })
    setBusy(null)
    setNote(describe(res, row.payer_email))
    reload?.()
  }

  async function download(row: Payment) {
    if (!supabase || !row.receipt_path) return
    const { data, error } = await supabase.storage.from('receipts').createSignedUrl(row.receipt_path, 120, { download: `recu-${row.receipt_number}.pdf` })
    if (error) return setNote(`${a.common.error} ${error.message}`)
    window.location.href = data.signedUrl
  }

  function exportCsv() {
    const header = [p.number, p.paidAt, p.kind, p.payer, p.email, p.amount, p.currency, p.method, p.reason, p.member, a.payments.receipt]
    const lines = rows.map((r) => [
      r.receipt_number, r.paid_at, a.options.paymentKind[r.kind], r.payer_name, r.payer_email ?? '',
      String(r.amount).replace('.', ','), r.currency, a.options.paymentMethod[r.method], r.reason,
      r.member_id ? members[r.member_id] ?? '' : '', r.email_sent_at ? formatDate(r.email_sent_at) : '',
    ].map(csvCell).join(';'))
    const blob = new Blob(['﻿' + [header.join(';'), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = Object.assign(document.createElement('a'), { href: url, download: `dons-cotisations-${year}.csv` })
    link.click()
    URL.revokeObjectURL(url)
  }

  const years = Array.from({ length: thisYear - 2025 + 2 }, (_, i) => 2025 + i).reverse()

  return (
    <>
      {note && <div className="mb-4 rounded-lg bg-forest-50 px-4 py-3 text-sm font-medium text-forest-700" role="status">{note}</div>}
      <CrudManager
        table="payments" title={p.title} lead={p.lead} createLabel={p.new}
        orderBy={{ column: 'receipt_number', ascending: false }}
        filterKey={String(year)}
        filter={(q) => q.gte('paid_at', `${year}-01-01`).lte('paid_at', `${year}-12-31`)}
        onRows={(r) => setRows(r as Payment[])}
        searchKeys={['receipt_number', 'payer_name', 'payer_email', 'reason']}
        canDelete={false}
        defaults={{ kind: 'don', currency: 'FCFA', method: 'especes', paid_at: new Date().toISOString().slice(0, 10), send_email: true }}
        editTitle={(r) => `${p.receipt} ${r.receipt_number}`}
        toolbar={<>
          <label className="flex items-center gap-2 text-sm font-semibold">
            {p.year}
            <select className={`${inputCls} w-28`} value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <Btn onClick={exportCsv} disabled={rows.length === 0}>{p.exportCsv}</Btn>
        </>}
        onSaved={async (row, _isNew, values) => {
          const res = await generateReceipt({ data: { paymentId: row.id, accessToken: session.access_token, sendEmail: !!values.send_email } })
          return describe(res, row.payer_email)
        }}
        rowActions={(r, reload) => (
          <>
            <Btn small disabled={!r.receipt_path} onClick={() => download(r as Payment)}>{p.download}</Btn>
            <Btn small disabled={busy === r.id || !r.payer_email} onClick={() => runReceipt(r as Payment, true, reload)}>{p.resend}</Btn>
            <Btn small tone="ghost" disabled={busy === r.id} onClick={() => runReceipt(r as Payment, false, reload)}>{p.regenerate}</Btn>
          </>
        )}
        columns={[
          { key: 'receipt_number', label: p.number, render: (r) => <strong className="whitespace-nowrap font-mono text-xs">{r.receipt_number}</strong> },
          { key: 'paid_at', label: f.date, render: (r) => formatDate(r.paid_at) },
          { key: 'payer_name', label: p.payer, render: (r) => <><strong>{r.payer_name}</strong>{r.reason && <p className="max-w-xs text-fg-muted">{r.reason}</p>}</> },
          { key: 'kind', label: p.kind, render: (r) => <Badge tone={r.kind === 'don' ? 'orange' : 'green'}>{a.options.paymentKind[r.kind as 'don']}</Badge> },
          { key: 'amount', label: p.amount, className: 'text-right', render: (r) => <span className="whitespace-nowrap font-semibold">{formatMoney(Number(r.amount), r.currency)}</span> },
          { key: 'email_sent_at', label: a.payments.receipt, render: (r) => r.email_sent_at
            ? <Badge tone="green">{format(p.emailSent, { date: formatDate(r.email_sent_at) })}</Badge>
            : <Badge>{p.emailNotSent}</Badge> },
        ]}
        fields={[
          { name: 'receipt_number', label: p.number, type: 'readonly', hidden: (v) => !v.receipt_number, help: p.immutable },
          { name: 'kind', label: p.kind, type: 'select', options: a.options.paymentKind, required: true },
          { name: 'member_id', label: p.member, type: 'select', options: members, nullable: true },
          { name: 'payer_name', label: p.payer, type: 'text', required: true },
          { name: 'payer_email', label: p.email, type: 'email', nullable: true },
          { name: 'amount', label: p.amount, type: 'number', required: true },
          { name: 'currency', label: p.currency, type: 'select', options: CURRENCIES },
          { name: 'method', label: p.method, type: 'select', options: a.options.paymentMethod },
          { name: 'reason', label: p.reason, type: 'text', help: p.reasonHelp },
          { name: 'paid_at', label: p.paidAt, type: 'date', required: true, createOnly: true },
          { name: 'notes', label: f.notes, type: 'textarea', rows: 3, nullable: true },
          { name: 'send_email', label: p.sendEmail, type: 'checkbox', virtual: true },
        ]}
      />
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-line bg-surface px-5 py-4 text-sm">
        <span className="font-semibold">{format(p.totals, { year })}</span>
        <span className="text-fg-muted">{format(p.count, { count: rows.length })}</span>
        {Object.entries(totals).map(([cur, v]) => <span key={cur} className="font-display text-lg">{formatMoney(v, cur)}</span>)}
      </div>
    </>
  )
}
