import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const control =
  'w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-fg placeholder:text-fg-muted/60 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-forest-100 aria-[invalid=true]:border-flame-600'

export function Field({ label, htmlFor, required, optionalLabel, error, help, children }: {
  label: string; htmlFor: string; required?: boolean; optionalLabel?: string; error?: string; help?: string; children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-fg">
        {label}
        {required ? <span className="text-flame-700" aria-hidden="true"> *</span> : optionalLabel ? <span className="font-normal text-fg-muted"> ({optionalLabel})</span> : null}
      </label>
      {children}
      {help && !error && <p className="mt-1.5 text-sm text-fg-muted">{help}</p>}
      {error && <p className="mt-1.5 text-sm font-medium text-flame-700" role="alert">{error}</p>}
    </div>
  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${control} ${props.className ?? ''}`} />
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={5} {...props} className={`${control} ${props.className ?? ''}`} />
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${control} appearance-none bg-[length:1rem] ${props.className ?? ''}`} />
}

/** Champ piège invisible : les robots le remplissent, les humains non. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Site web<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  )
}

export function Alert({ tone, children }: { tone: 'success' | 'error'; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 text-sm font-medium ${tone === 'success' ? 'bg-forest-50 text-forest-900' : 'bg-flame-50 text-flame-700'}`}>
      {children}
    </div>
  )
}

export const submitClasses =
  'inline-flex h-13 items-center justify-center gap-2 rounded-[var(--radius-pill)] bg-primary px-7 font-semibold text-white transition-colors hover:bg-forest-900 disabled:cursor-wait disabled:opacity-60'
