/**
 * Photos : réduction automatique dans le navigateur (WebP, 1600 px max) avant
 * l'envoi dans le stockage Supabase « media », pour des pages légères.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '~/lib/supabase'
import { useT } from '~/i18n'
import { Btn, Modal, Notice } from './ui'

const BUCKET = 'media'
const FOLDER = 'uploads'

export type MediaFile = { name: string; path: string; url: string; created_at: string | null }

async function resizeImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const keepPng = file.type === 'image/png' // logos : garder la transparence
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Conversion impossible'))), keepPng ? 'image/png' : 'image/webp', quality),
  )
}

export async function uploadImage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase non configuré')
  const blob = await resizeImage(file)
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/svg+xml' ? 'svg' : blob.type === 'image/gif' ? 'gif' : 'webp'
  const base = file.name.replace(/\.[^.]+$/, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40)
  const path = `${FOLDER}/${Date.now()}-${base || 'image'}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

export function useMediaLibrary() {
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const reload = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    const { data, error } = await supabase.storage.from(BUCKET).list(FOLDER, { limit: 1000, sortBy: { column: 'created_at', order: 'desc' } })
    if (error) setError(error.message)
    else
      setFiles((data ?? []).filter((f) => f.id).map((f) => {
        const path = `${FOLDER}/${f.name}`
        return { name: f.name, path, url: supabase!.storage.from(BUCKET).getPublicUrl(path).data.publicUrl, created_at: f.created_at }
      }))
    setLoading(false)
  }, [])
  useEffect(() => { reload() }, [reload])
  return { files, loading, error, reload }
}

export async function deleteMedia(path: string) {
  if (!supabase) return
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}

export function UploadButton({ onUploaded, multiple }: { onUploaded: (urls: string[]) => void; multiple?: boolean }) {
  const m = useT().admin.media
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  return (
    <span className="inline-flex flex-col gap-2">
      <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden
        onChange={async (e) => {
          const list = Array.from(e.target.files ?? [])
          if (!list.length) return
          setBusy(true); setError(null)
          try { onUploaded(await Promise.all(list.map(uploadImage))) } catch (err) { setError((err as Error).message) }
          setBusy(false)
          e.target.value = ''
        }} />
      <Btn tone="primary" disabled={busy} onClick={() => ref.current?.click()}>{busy ? m.uploading : m.upload}</Btn>
      {error && <Notice tone="error">{error}</Notice>}
    </span>
  )
}

export function MediaPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (url: string) => void }) {
  const m = useT().admin.media
  const { files, loading, reload } = useMediaLibrary()
  useEffect(() => { if (open) reload() }, [open, reload])
  return (
    <Modal open={open} title={m.choose} onClose={onClose}>
      <div className="mb-4"><UploadButton onUploaded={(urls) => { onPick(urls[0]); onClose() }} /></div>
      {loading ? <p className="text-fg-muted">…</p> : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {files.map((f) => (
            <li key={f.path}>
              <button type="button" onClick={() => { onPick(f.url); onClose() }} className="block w-full overflow-hidden rounded-lg ring-1 ring-line hover:ring-2 hover:ring-primary">
                <img src={f.url} alt={f.name} loading="lazy" className="aspect-square w-full bg-muted object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

export function ImageField({ value, onChange }: { value: string | null; onChange: (url: string | null) => void }) {
  const m = useT().admin.media
  const [picker, setPicker] = useState(false)
  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted ring-1 ring-line">
        {value ? <img src={value} alt="" className="size-full object-cover" /> : <span className="text-xs text-fg-muted">—</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        <UploadButton onUploaded={(urls) => onChange(urls[0])} />
        <Btn onClick={() => setPicker(true)}>{m.choose}</Btn>
        {value && <Btn tone="danger" onClick={() => onChange(null)}>{m.remove}</Btn>}
      </div>
      <MediaPicker open={picker} onClose={() => setPicker(false)} onPick={onChange} />
    </div>
  )
}
