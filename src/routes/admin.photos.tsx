import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { supabase } from '~/lib/supabase'
import { format } from '~/i18n'
import { useOverrides } from '~/admin/ContentEditor'
import { useT } from '~/i18n'
import { Btn, Notice, PageTitle } from '~/admin/ui'
import { ImageField, UploadButton, deleteMedia, useMediaLibrary } from '~/admin/media'

export const Route = createFileRoute('/admin/photos')({ component: Page })

function Page() {
  const a = useT().admin
  const m = a.media
  const { files, loading, error, reload } = useMediaLibrary()
  const [copied, setCopied] = useState<string | null>(null)
  return (
    <>
      <PageTitle title={m.title} lead={m.lead} actions={<UploadButton multiple onUploaded={() => reload()} />} />
      <HeroPhotos />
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

/** Les 5 photos rondes autour de l'illustration de la page d'accueil. */
function HeroPhotos() {
  const a = useT().admin
  const m = a.media
  const { overrides, setOverrides, loading } = useOverrides()
  const [err, setErr] = useState<string | null>(null)
  const keys = [1, 2, 3, 4, 5].map((n) => `home.heroPhotos.p${n}`)

  async function save(key: string, url: string | null) {
    if (!supabase) return
    setErr(null)
    const { error } = url
      ? await supabase.from('site_content').upsert({ key, locale: 'fr', value: url })
      : await supabase.from('site_content').delete().eq('key', key).eq('locale', 'fr')
    if (error) return setErr(error.message)
    setOverrides((o) => { const c = { ...o }; if (url) c[key] = url; else delete c[key]; return c })
  }

  const videoKey = 'home.heroVideo.url'
  const [video, setVideo] = useState<string | null>(null)
  const videoValue = video ?? overrides[videoKey] ?? ''

  return (
    <section className="mb-10 rounded-xl border border-line bg-surface p-5">
      <h2 className="text-xl font-semibold">{m.heroTitle}</h2>
      <p className="mt-1 max-w-2xl text-sm text-fg-muted">{m.heroLead}</p>
      {err && <div className="mt-3"><Notice tone="error">{a.common.error} {err}</Notice></div>}
      {loading ? <p className="mt-4 text-fg-muted">{a.common.loading}</p> : (
        <ul className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {keys.map((k, i) => (
            <li key={k}>
              <p className="mb-2 text-sm font-semibold">{format(m.heroSlot, { n: i + 1 })}</p>
              <ImageField value={overrides[k] || null} onChange={(url) => save(k, url)} />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 border-t border-line pt-6">
        <h3 className="text-lg font-semibold">{m.videoTitle}</h3>
        <p className="mt-1 max-w-2xl text-sm text-fg-muted">{m.videoLead}</p>
        <form
          className="mt-3 flex max-w-2xl flex-col gap-2 sm:flex-row"
          onSubmit={(e) => { e.preventDefault(); const v = videoValue.trim(); save(videoKey, v && /^https:\/\/.+/i.test(v) ? v : null) }}
        >
          <label className="sr-only" htmlFor="hero-video">{m.videoLabel}</label>
          <input id="hero-video" type="url" inputMode="url" placeholder="https://…/video.mp4" value={videoValue} onChange={(e) => setVideo(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2" />
          <button type="submit" className="rounded-lg bg-primary px-4 py-2 font-semibold text-white">{m.videoSave}</button>
        </form>
      </div>
    </section>
  )
}
