import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { useT } from '~/i18n'
import { supabase } from '~/lib/supabase'
import { Btn, Notice, PageTitle, inputCls } from '~/admin/ui'

export const Route = createFileRoute('/admin/mot-de-passe')({ component: Page })

function Page() {
  const a = useT().admin
  const p = a.password
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const pw = String(fd.get('pw') ?? ''), pw2 = String(fd.get('pw2') ?? '')
    if (pw.length < 10) return setMsg({ tone: 'error', text: p.tooShort })
    if (pw !== pw2) return setMsg({ tone: 'error', text: p.mismatch })
    setBusy(true)
    const { error } = await supabase!.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) setMsg({ tone: 'error', text: `${a.common.error} ${error.message}` })
    else { setMsg({ tone: 'success', text: p.done }); form.reset() }
  }
  return (
    <>
      <PageTitle title={p.title} />
      <form onSubmit={onSubmit} className="max-w-md space-y-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <label htmlFor="pw" className="mb-1.5 block text-sm font-semibold">{p.new}</label>
          <input id="pw" name="pw" type="password" autoComplete="new-password" className={inputCls} required minLength={10} />
          <p className="mt-1 text-xs text-fg-muted">{p.hint}</p>
        </div>
        <div>
          <label htmlFor="pw2" className="mb-1.5 block text-sm font-semibold">{p.confirm}</label>
          <input id="pw2" name="pw2" type="password" autoComplete="new-password" className={inputCls} required />
        </div>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <Btn type="submit" tone="primary" disabled={busy}>{p.submit}</Btn>
      </form>
    </>
  )
}
