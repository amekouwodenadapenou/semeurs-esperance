/**
 * Formulaires publics : contact et bénévole / adhésion.
 * Validation côté serveur, champ piège anti-robots (« website ») et
 * enregistrement dans Supabase (règle RLS : insertion publique, lecture admin).
 */
import { createServerFn } from '@tanstack/react-start'
import { supabase } from './supabase'

export type FormResult = { ok: true } | { ok: false; error: 'invalid' | 'notConfigured' | 'server'; fields?: string[] }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const clean = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

export type ContactInput = { name: string; email: string; subject: string; message: string; website?: string }

export const submitContact = createServerFn({ method: 'POST' })
  .validator((d: ContactInput) => d)
  .handler(async ({ data }): Promise<FormResult> => {
    if (clean(data.website)) return { ok: true } // robot : on ignore sans le signaler
    const row = {
      name: clean(data.name, 200),
      email: clean(data.email, 200).toLowerCase(),
      subject: clean(data.subject, 200),
      message: clean(data.message, 5000),
    }
    const bad = Object.entries(row).filter(([, v]) => !v).map(([k]) => k)
    if (row.email && !EMAIL.test(row.email)) bad.push('email')
    if (bad.length) return { ok: false, error: 'invalid', fields: bad }
    if (!supabase) return { ok: false, error: 'notConfigured' }
    const { error } = await supabase.from('messages').insert(row)
    if (error) return { ok: false, error: 'server' }
    const { notifyAssociation } = await import('~/server/notify')
    await notifyAssociation({
      subject: `[Site] ${row.subject} — ${row.name}`,
      replyTo: row.email,
      lines: [['Formulaire', 'Contact'], ['Nom', row.name], ['E-mail', row.email], ['Sujet', row.subject], ['Message', `\n${row.message}`]],
    })
    return { ok: true }
  })

/**
 * Inscription à la lettre d'information (pied de page) : enregistrée comme
 * un message, pour apparaître dans l'administration avec les autres messages.
 */
export const submitNewsletter = createServerFn({ method: 'POST' })
  .validator((d: { email: string; subject: string; message: string; website?: string }) => d)
  .handler(async ({ data }): Promise<FormResult> => {
    if (clean(data.website)) return { ok: true }
    const email = clean(data.email, 200).toLowerCase()
    if (!EMAIL.test(email)) return { ok: false, error: 'invalid', fields: ['email'] }
    if (!supabase) return { ok: false, error: 'notConfigured' }
    const { error } = await supabase.from('messages').insert({
      name: email,
      email,
      subject: clean(data.subject, 200),
      message: clean(data.message, 500),
    })
    if (error) return { ok: false, error: 'server' }
    const { notifyAssociation } = await import('~/server/notify')
    await notifyAssociation({
      subject: `[Site] Nouvelle inscription à la lettre d'information — ${email}`,
      replyTo: email,
      lines: [['Formulaire', "Lettre d'information"], ['E-mail', email]],
    })
    return { ok: true }
  })

export type ApplicationInput = {
  kind: 'benevole' | 'membre'
  category?: 'actif' | 'bienfaiteur' | ''
  first_name: string
  last_name: string
  email: string
  phone?: string
  city?: string
  interests?: string[]
  availability?: string
  message?: string
  website?: string
}

export const submitApplication = createServerFn({ method: 'POST' })
  .validator((d: ApplicationInput) => d)
  .handler(async ({ data }): Promise<FormResult> => {
    if (clean(data.website)) return { ok: true }
    const kind = data.kind === 'membre' ? 'membre' : 'benevole'
    const row = {
      kind,
      category: kind === 'membre' && (data.category === 'actif' || data.category === 'bienfaiteur') ? data.category : null,
      first_name: clean(data.first_name, 120),
      last_name: clean(data.last_name, 120),
      email: clean(data.email, 200).toLowerCase(),
      phone: clean(data.phone, 60) || null,
      city: clean(data.city, 120) || null,
      interests: Array.isArray(data.interests) ? data.interests.map((i) => clean(i, 60)).filter(Boolean).slice(0, 10) : [],
      availability: clean(data.availability, 500) || null,
      message: clean(data.message, 5000) || null,
    }
    const bad: string[] = []
    if (!row.first_name) bad.push('first_name')
    if (!row.last_name) bad.push('last_name')
    if (!EMAIL.test(row.email)) bad.push('email')
    if (bad.length) return { ok: false, error: 'invalid', fields: bad }
    if (!supabase) return { ok: false, error: 'notConfigured' }
    const { error } = await supabase.from('applications').insert(row)
    if (error) return { ok: false, error: 'server' }
    const label = kind === 'membre' ? `Demande d'adhésion${row.category ? ` (membre ${row.category})` : ''}` : 'Candidature bénévole'
    const { notifyAssociation } = await import('~/server/notify')
    await notifyAssociation({
      subject: `[Site] ${label} — ${row.first_name} ${row.last_name}`,
      replyTo: row.email,
      lines: [
        ['Formulaire', label], ['Prénom', row.first_name], ['Nom', row.last_name], ['E-mail', row.email],
        ['Téléphone', row.phone], ['Ville', row.city], ["Centres d'intérêt", row.interests.join(', ')],
        ['Disponibilités', row.availability], ['Message', row.message ? `\n${row.message}` : null],
      ],
    })
    return { ok: true }
  })
