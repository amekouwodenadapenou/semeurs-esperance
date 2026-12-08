import { useState } from 'react'

export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button type="button" className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-fg-muted hover:border-primary hover:text-primary"
      onClick={async () => { try { await navigator.clipboard.writeText(value); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* presse-papiers indisponible */ } }}>
      {ok ? done : label}
    </button>
  )
}
