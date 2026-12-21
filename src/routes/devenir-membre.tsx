import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { submitApplication, type ApplicationInput } from '~/lib/forms'
import { PageHero, SectionHeader } from '~/components/ui/Section'
import { Value } from '~/components/ui/Placeholder'
import { Alert, Field, Honeypot, Input, Select, Textarea, submitClasses } from '~/components/ui/Form'
import { SupportBand } from '~/components/layout/SupportBand'
import { AdvocacyIllustration } from '~/components/illustrations'

export const Route = createFileRoute('/devenir-membre')({
  head: pageHead('/devenir-membre', (t) => t.join.seo),
  component: JoinPage,
})

function JoinPage() {
  const t = useT()
  const j = t.join
  return (
    <>
      <PageHero eyebrow={j.hero.eyebrow} title={j.hero.title} lead={j.hero.lead}
        aside={<AdvocacyIllustration className="h-auto w-full rounded-[var(--radius-card)]" />} />

      <section className="container-page section grid gap-6 md:grid-cols-2">
        {[j.ways.volunteer, j.ways.member].map((w, i) => (
          <article key={w.title} className={`rounded-[var(--radius-card)] p-8 sm:p-10 ${i === 0 ? 'bg-forest-50' : 'bg-forest-50'}`}>
            <h2 className="text-3xl">{w.title}</h2>
            <p className="mt-3 text-lg text-fg-muted">{w.text}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="categories" className="bg-muted">
        <div className="container-page section">
          <SectionHeader id="categories" eyebrow={j.categories.eyebrow} title={j.categories.title} text={j.categories.intro} />
          <ul className="mt-8 sm:mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {j.categories.items.map((c) => (
              <li key={c.title} className="card p-7">
                <h3 className="text-xl">{c.title}</h3>
                <p className="mt-2 text-fg-muted">{c.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 card grid gap-6 p-8 md:grid-cols-[1.4fr_1fr_1fr] md:items-center">
            <div>
              <h3 className="text-2xl">{j.fees.title}</h3>
              <p className="mt-2 text-fg-muted">{j.fees.text}</p>
            </div>
            <div><p className="text-sm font-semibold text-primary">{j.fees.entry}</p><p className="mt-1 font-display text-2xl"><Value value={t.settings.membership.entryFee} /></p></div>
            <div><p className="text-sm font-semibold text-primary">{j.fees.annual}</p><p className="mt-1 font-display text-2xl"><Value value={t.settings.membership.annualFee} /></p></div>
          </div>
        </div>
      </section>

      <section id="formulaire" aria-labelledby="form-titre" className="container-page section scroll-mt-20">
        <div className="mx-auto max-w-3xl">
          <SectionHeader id="form-titre" eyebrow={j.form.eyebrow} title={j.form.title} />
          <JoinForm />
        </div>
      </section>
      <SupportBand />
    </>
  )
}

function JoinForm() {
  const t = useT()
  const f = t.join.form
  const c = t.common.forms
  const [kind, setKind] = useState<'benevole' | 'membre'>('benevole')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [invalid, setInvalid] = useState<string[]>([])

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    if (!fd.get('consent')) { setInvalid([]); setMessage(c.consentRequired); setState('error'); return }
    const data: ApplicationInput = {
      kind,
      category: (fd.get('category') as ApplicationInput['category']) ?? '',
      first_name: String(fd.get('first_name') ?? ''),
      last_name: String(fd.get('last_name') ?? ''),
      email: String(fd.get('email') ?? ''),
      phone: String(fd.get('phone') ?? ''),
      city: String(fd.get('city') ?? ''),
      interests: fd.getAll('interests').map(String),
      availability: String(fd.get('availability') ?? ''),
      message: String(fd.get('message') ?? ''),
      website: String(fd.get('website') ?? ''),
    }
    setState('sending')
    try {
      const res = await submitApplication({ data })
      if (res.ok) { setState('sent'); form.reset(); return }
      setInvalid(res.fields ?? [])
      setMessage(res.error === 'notConfigured' ? c.notConfigured : res.error === 'invalid' ? c.required : c.error)
      setState('error')
    } catch {
      setMessage(c.error); setState('error')
    }
  }

  if (state === 'sent') return <div className="mt-10"><Alert tone="success">{f.success}</Alert></div>
  const err = (name: string) => (invalid.includes(name) ? (name === 'email' ? c.invalidEmail : c.required) : undefined)

  return (
    <form onSubmit={onSubmit} noValidate className="relative mt-10 space-y-6">
      <Honeypot />
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">{f.kind}</legend>
        <div className="grid grid-cols-2 gap-3">
          {([['benevole', f.kindVolunteer], ['membre', f.kindMember]] as const).map(([v, label]) => (
            <label key={v} className={`cursor-pointer rounded-xl border-2 px-4 py-3 text-center font-semibold transition-colors ${kind === v ? 'border-primary bg-forest-50 text-primary' : 'border-line bg-surface'}`}>
              <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {kind === 'membre' && (
        <Field label={f.category} htmlFor="category">
          <Select id="category" name="category" defaultValue="actif">
            <option value="actif">{f.categoryActive}</option>
            <option value="bienfaiteur">{f.categoryBenefactor}</option>
          </Select>
        </Field>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={f.firstName} htmlFor="first_name" required error={err('first_name')}>
          <Input id="first_name" name="first_name" required autoComplete="given-name" aria-invalid={!!err('first_name')} />
        </Field>
        <Field label={f.lastName} htmlFor="last_name" required error={err('last_name')}>
          <Input id="last_name" name="last_name" required autoComplete="family-name" aria-invalid={!!err('last_name')} />
        </Field>
        <Field label={f.email} htmlFor="email" required error={err('email')}>
          <Input id="email" name="email" type="email" required autoComplete="email" aria-invalid={!!err('email')} />
        </Field>
        <Field label={f.phone} htmlFor="phone" optionalLabel={c.optional}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" />
        </Field>
      </div>
      <Field label={f.city} htmlFor="city" optionalLabel={c.optional}>
        <Input id="city" name="city" autoComplete="address-level2" />
      </Field>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">{f.interests}</legend>
        <div className="flex flex-wrap gap-2">
          {f.interestOptions.map((o) => (
            <label key={o} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-forest-50 has-[:checked]:text-primary">
              <input type="checkbox" name="interests" value={o} className="accent-[var(--color-forest-700)]" /> {o}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label={f.availability} htmlFor="availability" optionalLabel={c.optional}>
        <Input id="availability" name="availability" />
      </Field>
      <Field label={f.message} htmlFor="message" optionalLabel={c.optional}>
        <Textarea id="message" name="message" />
      </Field>
      <label className="flex items-start gap-3 text-sm text-fg-muted">
        <input type="checkbox" name="consent" required className="mt-1 accent-[var(--color-forest-700)]" />
        <span>{c.consent} <Link to="/confidentialite" className="text-primary underline">{c.privacyLink}</Link></span>
      </label>
      {state === 'error' && <Alert tone="error">{message}</Alert>}
      <button type="submit" disabled={state === 'sending'} className={submitClasses}>
        {state === 'sending' ? c.sending : f.submit}
      </button>
    </form>
  )
}
