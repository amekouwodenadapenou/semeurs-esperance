import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { isPlaceholder, useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { submitContact } from '~/lib/forms'
import { PageHero } from '~/components/ui/Section'
import { Phones, Placeholder, Value } from '~/components/ui/Placeholder'
import { Alert, Field, Honeypot, Input, Select, Textarea, submitClasses } from '~/components/ui/Form'
import { ButtonLink, HeartIcon } from '~/components/ui/Button'

export const Route = createFileRoute('/contact')({
  validateSearch: (s: Record<string, unknown>): { sujet?: string } => (typeof s.sujet === 'string' ? { sujet: s.sujet } : {}),
  head: pageHead('/contact', (t) => t.contact.seo),
  component: ContactPage,
})

function ContactPage() {
  const t = useT()
  const c = t.contact
  const st = t.settings
  const a = t.common.org.address
  const socials = Object.entries(st.social).filter(([, url]) => !isPlaceholder(url))
  const mapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent('Agbalépédogan, Lomé, Togo')}`
  return (
    <>
      <PageHero eyebrow={c.hero.eyebrow} title={c.hero.title} lead={c.hero.lead} />
      <section className="container-page section grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
        <div>
          <h2 className="text-3xl">{c.form.title}</h2>
          <ContactForm />
        </div>
        <aside className="space-y-6">
          <div className="card p-8">
            <h2 className="text-2xl">{c.info.title}</h2>
            <address className="mt-4 not-italic text-fg-muted">
              {t.common.org.name}<br />{a.line1}<br />{a.line2}<br />{a.city}
            </address>
            <a href={mapUrl} target="_blank" rel="noopener" className="mt-3 inline-block text-sm font-semibold text-primary underline">{t.common.map}</a>
            <dl className="mt-6 space-y-3 border-t border-line pt-6 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">{c.info.phone}</dt><dd className="text-right"><Phones value={st.contact.phone} className="items-end" /></dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">{c.info.whatsapp}</dt><dd><Value value={st.contact.whatsapp} href={`https://wa.me/${st.contact.whatsapp.replace(/\D/g, '')}`} /></dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">{c.info.email}</dt><dd><Value value={st.contact.email} href={`mailto:${st.contact.email}`} /></dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fg-muted">{c.info.hours}</dt><dd><Value value={st.contact.hours} /></dd></div>
              <div className="flex justify-between gap-4">
                <dt className="text-fg-muted">{c.info.social}</dt>
                <dd>{socials.length === 0 ? <Placeholder /> : socials.map(([n, u], i) => <span key={n}>{i > 0 && ' · '}<a href={u} target="_blank" rel="noopener" className="capitalize text-primary underline">{n}</a></span>)}</dd>
              </div>
            </dl>
          </div>
          <div className="rounded-[var(--radius-card)] bg-flame-700 p-8 text-white">
            <p className="font-display text-2xl">{t.common.cta.title}</p>
            <ButtonLink to="/faire-un-don" variant="light" className="mt-6"><HeartIcon /> {t.common.cta.donate}</ButtonLink>
          </div>
        </aside>
      </section>

      <section id="partenariat" aria-labelledby="partenariat-titre" className="scroll-mt-20 bg-forest-700 text-white">
        <div className="container-page section grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow !text-flame-300">{c.partnership.eyebrow}</p>
            <h2 id="partenariat-titre" className="mt-3 text-4xl !text-white sm:text-5xl">{c.partnership.title}</h2>
            <p className="mt-5 text-lg text-white/85">{c.partnership.text}</p>
            <Link to="/contact" search={{ sujet: 'Partenariat' }} hash="formulaire" className="mt-8 inline-flex h-13 items-center rounded-full bg-surface px-7 font-semibold text-fg hover:bg-cream">{c.partnership.cta}</Link>
          </div>
          <ul className="space-y-3">
            {c.partnership.items.map((it) => (
              <li key={it} className="flex items-start gap-3 rounded-2xl bg-white/8 p-5 ring-1 ring-white/15">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-flame-500" aria-hidden="true" />
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function ContactForm() {
  const t = useT()
  const f = t.contact.form
  const c = t.common.forms
  const { sujet } = Route.useSearch()
  const initialSubject = f.subjects.find((s) => sujet && s.toLowerCase().startsWith(sujet.toLowerCase())) ?? f.subjects[0]
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [invalid, setInvalid] = useState<string[]>([])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    if (!fd.get('consent')) { setInvalid([]); setMessage(c.consentRequired); setState('error'); return }
    setState('sending')
    try {
      const res = await submitContact({
        data: {
          name: String(fd.get('name') ?? ''), email: String(fd.get('email') ?? ''),
          subject: String(fd.get('subject') ?? ''), message: String(fd.get('message') ?? ''),
          website: String(fd.get('website') ?? ''),
        },
      })
      if (res.ok) { setState('sent'); form.reset(); return }
      setInvalid(res.fields ?? [])
      setMessage(res.error === 'notConfigured' ? c.notConfigured : res.error === 'invalid' ? c.required : c.error)
      setState('error')
    } catch {
      setMessage(c.error); setState('error')
    }
  }

  if (state === 'sent') return <div className="mt-8"><Alert tone="success">{f.success}</Alert></div>
  const err = (n: string) => (invalid.includes(n) ? (n === 'email' ? c.invalidEmail : c.required) : undefined)
  return (
    <form id="formulaire" onSubmit={onSubmit} noValidate className="relative mt-8 scroll-mt-24 space-y-6">
      <Honeypot />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={f.name} htmlFor="name" required error={err('name')}>
          <Input id="name" name="name" required autoComplete="name" aria-invalid={!!err('name')} />
        </Field>
        <Field label={f.email} htmlFor="email" required error={err('email')}>
          <Input id="email" name="email" type="email" required autoComplete="email" aria-invalid={!!err('email')} />
        </Field>
      </div>
      <Field label={f.subject} htmlFor="subject" required>
        <Select id="subject" name="subject" defaultValue={initialSubject} key={initialSubject}>
          {f.subjects.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </Field>
      <Field label={f.message} htmlFor="message" required error={err('message')}>
        <Textarea id="message" name="message" rows={7} required aria-invalid={!!err('message')} />
      </Field>
      <label className="flex items-start gap-3 text-sm text-fg-muted">
        <input type="checkbox" name="consent" required className="mt-1 accent-[var(--color-forest-700)]" />
        <span>{c.consent} <Link to="/confidentialite" className="text-primary underline">{c.privacyLink}</Link></span>
      </label>
      {state === 'error' && <Alert tone="error">{message}</Alert>}
      <button type="submit" disabled={state === 'sending'} className={submitClasses}>{state === 'sending' ? c.sending : f.submit}</button>
    </form>
  )
}
