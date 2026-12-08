import type { ReactNode } from 'react'

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="text-2xl">{title}</h2>
      <div className="mt-3 space-y-2 text-fg-muted">{children}</div>
    </section>
  )
}
