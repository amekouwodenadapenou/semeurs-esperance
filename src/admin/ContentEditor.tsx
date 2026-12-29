/**
 * Éditeur des textes du site : chaque texte des fichiers de traduction peut
 * être remplacé depuis l'administration (table site_content).
 */
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '~/lib/supabase'
import { dictionaries, editableNamespaces, flatten, PLACEHOLDER, useT, type Namespace } from '~/i18n'
import { Badge, Btn, Notice, inputCls } from './ui'

type Overrides = Record<string, string>

export function useOverrides() {
  const [overrides, setOverrides] = useState<Overrides>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    supabase?.from('site_content').select('key, value').eq('locale', 'fr').then(({ data, error }) => {
      if (error) setError(error.message)
      else setOverrides(Object.fromEntries((data ?? []).map((r) => [r.key, r.value])))
      setLoading(false)
    })
  }, [])
  return { overrides, setOverrides, loading, error }
}

/** Nombre de textes encore marqués « [À compléter] ». */
export function countPlaceholders(overrides: Overrides) {
  let n = 0
  for (const ns of editableNamespaces) {
    const flat = flatten(dictionaries.fr[ns], ns)
    for (const [k, v] of Object.entries(flat)) if ((overrides[k] ?? v).includes(PLACEHOLDER)) n++
  }
  return n
}

/** Libellé lisible d'une clé : « home.hero.title » → « hero › title ». */
function prettyKey(key: string) {
  return key.split('.').slice(1).join(' › ')
}

export function TextRow({ k, label, def, current, isOverride, onSaved, onReset }: {
  k: string; label: string; def: string; current: string; isOverride: boolean
  onSaved: (k: string, v: string) => void; onReset: (k: string) => void
}) {
  const a = useT().admin
  const [value, setValue] = useState(current)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => setValue(current), [current])
  const dirty = value !== current
  const long = def.length > 90 || def.includes('\n')

  async function save() {
    if (!supabase) return
    setBusy(true); setErr(null)
    const { error } = value === def
      ? await supabase.from('site_content').delete().eq('key', k).eq('locale', 'fr')
      : await supabase.from('site_content').upsert({ key: k, locale: 'fr', value })
    setBusy(false)
    if (error) return setErr(error.message)
    if (value === def) onReset(k)
    else onSaved(k, value)
  }
  async function reset() {
    if (!supabase) return
    setBusy(true)
    const { error } = await supabase.from('site_content').delete().eq('key', k).eq('locale', 'fr')
    setBusy(false)
    if (error) return setErr(error.message)
    onReset(k)
  }

  return (
    <div className="grid gap-2 border-b border-line py-4 last:border-b-0 lg:grid-cols-[16rem_1fr] lg:gap-6">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {isOverride && <Badge tone="green">{a.texts.modified}</Badge>}
          {current.includes(PLACEHOLDER) && <Badge tone="orange">{PLACEHOLDER}</Badge>}
        </div>
      </div>
      <div>
        {long
          ? <textarea className={inputCls} rows={Math.min(8, Math.ceil(def.length / 90) + 1)} value={value} onChange={(e) => setValue(e.target.value)} aria-label={label} />
          : <input className={inputCls} value={value} onChange={(e) => setValue(e.target.value)} aria-label={label} />}
        {isOverride && <p className="mt-1 text-xs text-fg-muted">{a.texts.default} : {def}</p>}
        <div className="mt-2 flex gap-2">
          <Btn small tone="primary" disabled={!dirty || busy} onClick={save}>{busy ? a.common.saving : a.common.save}</Btn>
          {isOverride && <Btn small tone="ghost" disabled={busy} onClick={reset}>{a.texts.reset}</Btn>}
        </div>
        {err && <div className="mt-2"><Notice tone="error">{err}</Notice></div>}
      </div>
    </div>
  )
}

export function ContentEditor({ namespaces, labels, initialOnlyMissing = false }: {
  namespaces: readonly Namespace[]; labels?: Record<string, string>; initialOnlyMissing?: boolean
}) {
  const a = useT().admin
  const { overrides, setOverrides, loading, error } = useOverrides()
  const [ns, setNs] = useState<Namespace>(namespaces[0])
  const [search, setSearch] = useState('')
  const [onlyMissing, setOnlyMissing] = useState(initialOnlyMissing)

  const entries = useMemo(() => {
    const flat = Object.entries(flatten(dictionaries.fr[ns], ns))
    const s = search.trim().toLowerCase()
    return flat.filter(([k, def]) => {
      if (k.startsWith('home.heroPhotos.')) return false
      const cur = overrides[k] ?? def
      if (onlyMissing && !cur.includes(PLACEHOLDER)) return false
      return !s || k.toLowerCase().includes(s) || cur.toLowerCase().includes(s) || (labels?.[k] ?? '').toLowerCase().includes(s)
    })
  }, [ns, search, onlyMissing, overrides, labels])

  if (loading) return <p className="text-fg-muted">{a.common.loading}</p>
  if (error) return <Notice tone="error">{a.common.error} {error}</Notice>

  return (
    <div>
      {namespaces.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-1.5" role="tablist">
          {namespaces.map((n) => (
            <button key={n} role="tab" aria-selected={n === ns} type="button" onClick={() => setNs(n)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${n === ns ? 'bg-primary text-white' : 'bg-surface text-fg-muted ring-1 ring-line hover:text-fg'}`}>
              {(a.texts.namespaces as Record<string, string>)[n] ?? n}
            </button>
          ))}
        </div>
      )}
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={a.common.search} className={`${inputCls} max-w-sm`} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} className="size-4 accent-[var(--color-forest-700)]" />
          {a.texts.onlyMissing}
        </label>
      </div>
      <div className="rounded-xl border border-line bg-surface px-5">
        {entries.length === 0 && <p className="py-6 text-center text-fg-muted">{a.common.empty}</p>}
        {entries.map(([k, def]) => (
          <TextRow key={k} k={k} label={labels?.[k] ?? prettyKey(k)} def={def} current={overrides[k] ?? def} isOverride={k in overrides}
            onSaved={(key, v) => setOverrides((o) => ({ ...o, [key]: v }))}
            onReset={(key) => setOverrides((o) => { const c = { ...o }; delete c[key]; return c })} />
        ))}
      </div>
    </div>
  )
}

/** Variante groupée pour les coordonnées et moyens de don. */
export function SettingsEditor() {
  const a = useT().admin
  const labels = a.settings.labels as Record<string, string>
  const { overrides, setOverrides, loading, error } = useOverrides()
  const flat = flatten(dictionaries.fr.settings, 'settings')
  const groups: Array<[string, string[]]> = [
    [a.settings.groups.contact, Object.keys(flat).filter((k) => k.startsWith('settings.contact.'))],
    [a.settings.groups.social, Object.keys(flat).filter((k) => k.startsWith('settings.social.'))],
    [a.settings.groups.donate, Object.keys(flat).filter((k) => k.startsWith('settings.donate.'))],
    [a.settings.groups.membership, Object.keys(flat).filter((k) => k.startsWith('settings.membership.'))],
    [a.settings.groups.legal, Object.keys(flat).filter((k) => k.startsWith('settings.legal.'))],
    [a.settings.groups.receipt, Object.keys(flat).filter((k) => k.startsWith('settings.receipt.'))],
    [a.settings.groups.other, ['settings.zones', 'settings.assembly.location', 'settings.assembly.time']],
  ]
  if (loading) return <p className="text-fg-muted">{a.common.loading}</p>
  if (error) return <Notice tone="error">{a.common.error} {error}</Notice>
  return (
    <div className="space-y-8">
      {groups.map(([title, keys]) => (
        <section key={title}>
          <h2 className="mb-3 font-display text-xl">{title}</h2>
          <div className="rounded-xl border border-line bg-surface px-5">
            {keys.map((k) => (
              <TextRow key={k} k={k} label={labels[k] ?? prettyKey(k)} def={flat[k]} current={overrides[k] ?? flat[k]} isOverride={k in overrides}
                onSaved={(key, v) => setOverrides((o) => ({ ...o, [key]: v }))}
                onReset={(key) => setOverrides((o) => { const c = { ...o }; delete c[key]; return c })} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
