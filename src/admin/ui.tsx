/** Petits composants de l'interface d'administration. */
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react'

export const inputCls =
  'w-full rounded-lg border border-line bg-surface px-3 py-2 text-[0.95rem] text-fg focus:border-primary focus:outline-none focus:ring-2 focus:ring-forest-100 disabled:bg-muted disabled:text-fg-muted'

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'accent' | 'outline' | 'danger' | 'ghost'; small?: boolean }
export function Btn({ tone = 'outline', small, className = '', ...rest }: BtnProps) {
  const tones = {
    primary: 'bg-primary text-white hover:bg-forest-900',
    accent: 'bg-accent text-white hover:bg-flame-700',
    outline: 'border border-line bg-surface text-fg hover:border-primary hover:text-primary',
    danger: 'border border-flame-100 bg-flame-50 text-flame-700 hover:bg-flame-100',
    ghost: 'text-fg-muted hover:text-primary',
  }
  return (
    <button type="button" {...rest}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${small ? 'h-8 px-2.5 text-xs' : 'h-10 px-4 text-sm'} ${tones[tone]} ${className}`} />
  )
}

export function PageTitle({ title, lead, actions }: { title: string; lead?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold">{title}</h1>
        {lead && <p className="mt-2 max-w-3xl text-fg-muted">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'green' | 'orange' | 'aqua' }) {
  const t = { neutral: 'bg-muted text-fg-muted', green: 'bg-forest-50 text-forest-700', orange: 'bg-flame-50 text-flame-700', aqua: 'bg-forest-50 text-forest-700' }
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${t[tone]}`}>{children}</span>
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const t = { info: 'bg-forest-50 text-forest-700', error: 'bg-flame-50 text-flame-700', success: 'bg-forest-50 text-forest-900' }
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 text-sm font-medium ${t[tone]}`}>{children}</div>
}

/** Panneau latéral (formulaire d'édition). */
export function Drawer({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative flex h-full w-full max-w-2xl flex-col bg-bg shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-display text-2xl">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-muted" aria-label="Fermer">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-bg p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl">{title}</h2>
          <Btn tone="ghost" onClick={onClose}>Fermer</Btn>
        </div>
        {children}
      </div>
    </div>
  )
}

export function formatMoney(amount: number, currency = 'FCFA') {
  const n = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(amount).replace(/ /g, ' ')
  return `${n} ${currency}`
}

export function formatDate(d: string | null | undefined, withTime = false) {
  if (!d) return '—'
  const date = new Date(d.length === 10 ? `${d}T00:00:00Z` : d)
  return new Intl.DateTimeFormat('fr-FR', withTime
    ? { dateStyle: 'short', timeStyle: 'short' }
    : { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(date)
}
