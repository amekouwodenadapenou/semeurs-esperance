import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { useT } from '~/i18n'
import { seo } from '~/lib/seo'
import { supabase } from '~/lib/supabase'
import { AdminSessionProvider, useAdminSession } from '~/admin/session'
import { Btn, Notice, inputCls } from '~/admin/ui'

export const Route = createFileRoute('/admin')({
  // Espace privé : rendu uniquement dans le navigateur, exclu des moteurs de recherche.
  ssr: false,
  head: () => seo({ title: "Administration — Semeurs d'Espérance", path: '/admin', noindex: true }),
  component: AdminRoot,
})

function AdminRoot() {
  const a = useT().admin
  if (!supabase)
    return (
      <Center>
        <h1 className="text-2xl font-semibold">{a.notConfigured.title}</h1>
        <p className="mt-3 text-fg-muted">{a.notConfigured.text}</p>
      </Center>
    )
  return (
    <AdminSessionProvider>
      <Gate />
    </AdminSessionProvider>
  )
}

function Gate() {
  const s = useAdminSession()
  const a = useT().admin
  if (s.status === 'loading') return <Center><p className="text-fg-muted">{a.common.loading}</p></Center>
  if (s.status === 'signedOut') return <Login />
  if (s.status === 'forbidden')
    return (
      <Center>
        <Notice tone="error">{a.login.notAdmin}</Notice>
        <Btn className="mt-4" onClick={() => supabase!.auth.signOut()}>{a.login.logout}</Btn>
      </Center>
    )
  return <Shell />
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-muted p-4">
      <div className="w-full max-w-md rounded-2xl bg-surface p-8 shadow-[var(--shadow-lift)]">{children}</div>
    </div>
  )
}

function Login() {
  const a = useT().admin
  const [mode, setMode] = useState<'login' | 'forgot'>('login')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'error' | 'success'; text: string } | null>(null)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const email = String(fd.get('email') ?? '').trim()
    setBusy(true); setMsg(null)
    if (mode === 'login') {
      const { error } = await supabase!.auth.signInWithPassword({ email, password: String(fd.get('password') ?? '') })
      if (error) setMsg({ tone: 'error', text: a.login.error })
    } else {
      await supabase!.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin/mot-de-passe` })
      setMsg({ tone: 'success', text: a.login.forgotSent })
    }
    setBusy(false)
  }

  return (
    <Center>
      <img src="/brand/logo-mark-240.png" alt="" width={72} height={57} className="mb-4" />
      <h1 className="text-3xl font-semibold">{mode === 'login' ? a.login.title : a.login.forgot}</h1>
      <p className="mt-2 text-fg-muted">{mode === 'login' ? a.login.lead : a.login.forgotLead}</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">{a.login.email}</label>
          <input id="email" name="email" type="email" required autoComplete="username" className={inputCls} />
        </div>
        {mode === 'login' && (
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">{a.login.password}</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className={inputCls} />
          </div>
        )}
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <Btn type="submit" tone="primary" disabled={busy} className="w-full">{mode === 'login' ? a.login.submit : a.login.forgotSubmit}</Btn>
      </form>
      <button type="button" className="mt-4 text-sm font-semibold text-primary hover:underline" onClick={() => { setMode(mode === 'login' ? 'forgot' : 'login'); setMsg(null) }}>
        {mode === 'login' ? a.login.forgot : a.login.back}
      </button>
      <p className="mt-6 border-t border-line pt-4 text-sm"><Link to="/" className="text-fg-muted hover:text-primary">← {a.viewSite}</Link></p>
    </Center>
  )
}

function Shell() {
  const a = useT().admin
  const n = a.nav
  const s = useAdminSession()
  const [menu, setMenu] = useState(false)
  const groups = [
    { title: null, items: [{ to: '/admin', label: n.dashboard, exact: true }] },
    { title: n.groupContent, items: [
      { to: '/admin/textes', label: n.texts }, { to: '/admin/coordonnees', label: n.settings },
      { to: '/admin/actions', label: n.actions }, { to: '/admin/actualites', label: n.news },
      { to: '/admin/equipe', label: n.team }, { to: '/admin/partenaires', label: n.partners }, { to: '/admin/projets', label: n.projects }, { to: '/admin/galerie', label: n.gallery }, { to: '/admin/photos', label: n.media },
    ] },
    { title: n.groupPeople, items: [
      { to: '/admin/messages', label: n.messages }, { to: '/admin/candidatures', label: n.applications }, { to: '/admin/adherents', label: n.members },
    ] },
    { title: n.groupMoney, items: [{ to: '/admin/paiements', label: n.payments }] },
  ] as const

  const nav = (
    <nav aria-label={a.brand} className="space-y-6">
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-[0.14em] text-cream/50">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.map((it) => (
              <li key={it.to}>
                <Link to={it.to} onClick={() => setMenu(false)} activeOptions={{ exact: 'exact' in it && it.exact }}
                  className="block rounded-lg px-3 py-2 text-[0.95rem] text-cream/80 hover:bg-white/10 hover:text-white"
                  activeProps={{ className: '!bg-white/15 !text-white font-semibold' }}>
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-muted lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className={`${menu ? 'block' : 'hidden'} fixed inset-0 z-40 overflow-y-auto bg-ink p-5 lg:sticky lg:top-0 lg:block lg:h-screen`}>
        <div className="mb-8 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-cream p-1"><img src="/brand/logo-mark-240.png" alt="" width={40} height={32} /></span>
            <span className="font-display text-lg leading-tight text-white">Semeurs<br />d'Espérance</span>
          </Link>
          <button type="button" className="text-cream lg:hidden" onClick={() => setMenu(false)} aria-label={a.common.close}>✕</button>
        </div>
        {nav}
        <div className="mt-8 space-y-1 border-t border-white/10 pt-4 text-sm">
          <Link to="/admin/mot-de-passe" className="block rounded-lg px-3 py-2 text-cream/70 hover:text-white">{n.password}</Link>
          <a href="/" target="_blank" rel="noopener" className="block rounded-lg px-3 py-2 text-cream/70 hover:text-white">{a.viewSite} ↗</a>
          <button type="button" onClick={() => supabase!.auth.signOut()} className="block w-full rounded-lg px-3 py-2 text-left text-cream/70 hover:text-white">{a.login.logout}</button>
          {s.status === 'ready' && <p className="px-3 pt-2 text-xs text-cream/40">{s.session.user.email}</p>}
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
          <span className="font-display text-lg">{a.brand}</span>
          <Btn onClick={() => setMenu(true)}>Menu</Btn>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
