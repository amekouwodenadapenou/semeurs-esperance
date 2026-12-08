import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useT } from '~/i18n'
import { Btn, Notice, PageTitle } from '~/admin/ui'
import { UploadButton, deleteMedia, useMediaLibrary } from '~/admin/media'

export const Route = createFileRoute('/admin/photos')({ component: Page })

function Page() {
  const a = useT().admin
  const m = a.media
  const { files, loading, error, reload } = useMediaLibrary()
  const [copied, setCopied] = useState<string | null>(null)
  return (
    <>
      <PageTitle title={m.title} lead={m.lead} actions={<UploadButton multiple onUploaded={() => reload()} />} />
      {error && <Notice tone="error">{a.common.error} {error}</Notice>}
      {loading ? <p className="text-fg-muted">{a.common.loading}</p> : files.length === 0 ? <p className="text-fg-muted">{a.common.empty}</p> : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {files.map((f) => (
            <li key={f.path} className="overflow-hidden rounded-xl border border-line bg-surface">
              <img src={f.url} alt={f.name} loading="lazy" className="aspect-[4/3] w-full bg-muted object-cover" />
              <div className="space-y-2 p-3">
                <p className="truncate text-xs text-fg-muted" title={f.name}>{f.name}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Btn small onClick={async () => { await navigator.clipboard.writeText(f.url); setCopied(f.path) }}>{copied === f.path ? m.copied : m.copy}</Btn>
                  <Btn small tone="danger" onClick={async () => { if (window.confirm(a.common.confirmDelete)) { await deleteMedia(f.path); reload() } }}>{a.common.delete}</Btn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
