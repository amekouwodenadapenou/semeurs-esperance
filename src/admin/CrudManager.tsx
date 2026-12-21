/**
 * Gestionnaire générique d'une table Supabase : liste, recherche, ajout,
 * modification, suppression. Chaque page d'administration le configure
 * avec ses champs et ses colonnes. La sécurité repose sur les règles RLS
 * (seuls les administrateurs peuvent écrire).
 */
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import type { PostgrestFilterBuilder } from '@supabase/postgrest-js'
import { supabase } from '~/lib/supabase'
import { useT } from '~/i18n'
import { Btn, Drawer, Notice, PageTitle, inputCls } from './ui'
import { ImageField } from './media'

type Row = Record<string, any>

export type FieldDef = {
  name: string
  label: string
  type: 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'checkbox' | 'image' | 'email' | 'tags' | 'readonly'
  options?: Record<string, string>
  required?: boolean
  nullable?: boolean
  help?: string
  rows?: number
  /** Champ de formulaire non enregistré dans la table (transmis à onSaved). */
  virtual?: boolean
  /** Non modifiable après création. */
  createOnly?: boolean
  hidden?: (values: Row) => boolean
}

export type Column = { key: string; label: string; render?: (row: Row) => ReactNode; className?: string }

type Props = {
  table: string
  title: string
  lead?: string
  fields: FieldDef[]
  columns: Column[]
  orderBy: { column: string; ascending?: boolean }
  select?: string
  defaults?: Row
  canCreate?: boolean
  canDelete?: boolean
  searchKeys?: string[]
  filter?: (q: PostgrestFilterBuilder<any, any, any, any>) => PostgrestFilterBuilder<any, any, any, any>
  filterKey?: string
  toolbar?: ReactNode
  rowActions?: (row: Row, reload: () => void) => ReactNode
  /** Appelé après l'enregistrement ; peut renvoyer un message à afficher. */
  onSaved?: (row: Row, isNew: boolean, values: Row) => Promise<string | void>
  onRows?: (rows: Row[]) => void
  createLabel?: string
  editTitle?: (row: Row) => string
}

function toInput(field: FieldDef, v: unknown) {
  if (v === null || v === undefined) return field.type === 'checkbox' ? false : ''
  if (field.type === 'datetime' && typeof v === 'string') {
    const d = new Date(v)
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    return local.toISOString().slice(0, 16)
  }
  if (field.type === 'date' && typeof v === 'string') return v.slice(0, 10)
  if (field.type === 'tags' && Array.isArray(v)) return v.join(', ')
  return v
}

function fromInput(field: FieldDef, v: any) {
  if (field.type === 'checkbox') return !!v
  if (field.type === 'number') return v === '' || v === null ? (field.nullable ? null : 0) : Number(v)
  if (field.type === 'tags') return String(v ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  if (field.type === 'datetime') return v ? new Date(v).toISOString() : null
  if (v === '' || v === undefined) return field.nullable ? null : ''
  return typeof v === 'string' ? v.trim() : v
}

export function CrudManager(props: Props) {
  const {
    table, title, lead, fields, columns, orderBy, select = '*', defaults = {}, canCreate = true, canDelete = true,
    searchKeys = [], filter, filterKey, toolbar, rowActions, onSaved, onRows, createLabel, editTitle,
  } = props
  const a = useT().admin
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<{ row: Row | null; values: Row } | null>(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    let q = supabase.from(table).select(select)
    if (filter) q = filter(q as any) as any
    const { data, error } = await q.order(orderBy.column, { ascending: orderBy.ascending ?? true })
    if (error) setError(error.message)
    else { setError(null); setRows((data ?? []) as unknown as Row[]); onRows?.((data ?? []) as unknown as Row[]) }
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, select, orderBy.column, orderBy.ascending, filterKey])

  useEffect(() => { reload() }, [reload])

  const visible = useMemo(() => {
    const s = search.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(s)))
  }, [rows, search, searchKeys])

  function open(row: Row | null) {
    const base = row ?? defaults
    const values: Row = {}
    for (const f of fields) values[f.name] = toInput(f, base[f.name] ?? defaults[f.name])
    setFormError(null)
    setEditing({ row, values })
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!editing || !supabase) return
    const isNew = !editing.row
    const payload: Row = {}
    for (const f of fields) {
      if (f.virtual || f.type === 'readonly') continue
      if (f.createOnly && !isNew) continue
      if (f.hidden?.(editing.values)) continue
      payload[f.name] = fromInput(f, editing.values[f.name])
    }
    const missing = fields.filter((f) => f.required && !f.hidden?.(editing.values) && (payload[f.name] === '' || payload[f.name] === null))
    if (missing.length) return setFormError(`${a.common.error} ${missing.map((f) => f.label).join(', ')}`)
    setSaving(true); setFormError(null)
    const res = isNew
      ? await supabase.from(table).insert(payload).select().single()
      : await supabase.from(table).update(payload).eq('id', editing.row!.id).select().single()
    if (res.error) { setSaving(false); return setFormError(`${a.common.error} ${res.error.message}`) }
    let msg: string | void = a.common.saved
    if (onSaved) {
      try { msg = (await onSaved(res.data as Row, isNew, editing.values)) || a.common.saved }
      catch (err) { msg = `${a.common.error} ${(err as Error).message}` }
    }
    setSaving(false)
    setEditing(null)
    setFlash(msg)
    reload()
  }

  async function remove(row: Row) {
    if (!supabase || !window.confirm(a.common.confirmDelete)) return
    const { error } = await supabase.from(table).delete().eq('id', row.id)
    if (error) setFlash(`${a.common.error} ${error.message}`)
    else reload()
  }

  const set = (name: string, v: unknown) => setEditing((e) => (e ? { ...e, values: { ...e.values, [name]: v } } : e))

  return (
    <>
      <PageTitle title={title} lead={lead}
        actions={<>{toolbar}{canCreate && <Btn tone="primary" onClick={() => open(null)}>+ {createLabel ?? a.common.add}</Btn>}</>} />

      {flash && <div className="mb-4"><Notice tone={flash.startsWith(a.common.error) ? 'error' : 'success'}>{flash}</Notice></div>}
      {error && <div className="mb-4"><Notice tone="error">{a.common.error} {error}</Notice></div>}

      {searchKeys.length > 0 && (
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={a.common.search} className={`${inputCls} mb-4 max-w-sm`} />
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-muted/60 text-xs uppercase tracking-wider text-fg-muted">
            <tr>
              {columns.map((c) => <th key={c.key} scope="col" className={`px-4 py-3 font-semibold ${c.className ?? ''}`}>{c.label}</th>)}
              <th scope="col" className="px-4 py-3 text-right font-semibold">{a.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-fg-muted">{a.common.loading}</td></tr>
            ) : visible.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-fg-muted">{a.common.empty}</td></tr>
            ) : visible.map((row) => (
              <tr key={row.id} className="align-top hover:bg-muted/40">
                {columns.map((c) => <td key={c.key} className={`px-4 py-3 ${c.className ?? ''}`}>{c.render ? c.render(row) : String(row[c.key] ?? '—')}</td>)}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {rowActions?.(row, reload)}
                    <Btn small onClick={() => open(row)}>{a.common.edit}</Btn>
                    {canDelete && <Btn small tone="danger" onClick={() => remove(row)}>{a.common.delete}</Btn>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer open={!!editing} onClose={() => setEditing(null)}
        title={editing?.row ? (editTitle?.(editing.row) ?? a.common.edit) : (createLabel ?? a.common.add)}
        footer={<>
          <Btn onClick={() => setEditing(null)}>{a.common.cancel}</Btn>
          <Btn tone="primary" type="submit" form="crud-form" disabled={saving}>{saving ? a.common.saving : a.common.save}</Btn>
        </>}>
        {editing && (
          <form id="crud-form" onSubmit={save} className="space-y-5">
            {fields.filter((f) => !f.hidden?.(editing.values)).map((f) => (
              <FieldInput key={f.name} field={f} value={editing.values[f.name]} onChange={(v) => set(f.name, v)}
                disabled={f.type === 'readonly' || (!!f.createOnly && !!editing.row)} />
            ))}
            {formError && <Notice tone="error">{formError}</Notice>}
          </form>
        )}
      </Drawer>
    </>
  )
}

function FieldInput({ field: f, value, onChange, disabled }: { field: FieldDef; value: any; onChange: (v: any) => void; disabled?: boolean }) {
  const id = `f-${f.name}`
  let control: ReactNode
  switch (f.type) {
    case 'textarea':
    case 'readonly':
      control = f.type === 'readonly' && String(value ?? '').length < 80
        ? <input id={id} className={inputCls} value={String(value ?? '')} disabled />
        : <textarea id={id} className={inputCls} rows={f.rows ?? 5} value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      break
    case 'select':
      control = (
        <select id={id} className={inputCls} value={value ?? ''} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {f.nullable && <option value="">—</option>}
          {Object.entries(f.options ?? {}).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      )
      break
    case 'checkbox':
      return (
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} disabled={disabled} className="size-4 accent-[var(--color-forest-700)]" />
          {f.label}
        </label>
      )
    case 'image':
      control = <ImageField value={value || null} onChange={onChange} />
      break
    default:
      control = (
        <input id={id} className={inputCls} disabled={disabled}
          type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'datetime' ? 'datetime-local' : f.type === 'email' ? 'email' : 'text'}
          step={f.type === 'number' ? 'any' : undefined}
          value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      )
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{f.label}{f.required && <span className="text-flame-700"> *</span>}</label>
      {control}
      {f.help && <p className="mt-1 text-xs text-fg-muted">{f.help}</p>}
    </div>
  )
}
