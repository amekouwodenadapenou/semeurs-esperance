import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { format, useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { getGallery } from '~/lib/content'
import { formatDateFr } from '~/lib/dates'
import type { GalleryCategory, GalleryPhoto } from '~/lib/types'
import { PageHero } from '~/components/ui/Section'
import { Placeholder } from '~/components/ui/Placeholder'
import { ButtonLink } from '~/components/ui/Button'

export const Route = createFileRoute('/galerie')({
  loader: () => getGallery(),
  head: pageHead('/galerie', (t) => t.gallery.seo),
  component: GalleryPage,
})

const CATEGORIES: GalleryCategory[] = ['education', 'water', 'advocacy', 'association']

function GalleryPage() {
  const photos = Route.useLoaderData()
  const g = useT().gallery
  const [filter, setFilter] = useState<GalleryCategory | 'all'>('all')
  const [open, setOpen] = useState<number | null>(null)
  const shown = useMemo(() => (filter === 'all' ? photos : photos.filter((p) => p.category === filter)), [photos, filter])

  return (
    <>
      <PageHero eyebrow={g.hero.eyebrow} title={g.hero.title} lead={g.hero.lead} />

      <section className="container-page section">
        {photos.length === 0 ? <EmptyGallery /> : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label={g.filters.label} className="flex flex-wrap gap-2">
                {(['all', ...CATEGORIES] as const).map((c) => {
                  const n = c === 'all' ? photos.length : photos.filter((p) => p.category === c).length
                  if (c !== 'all' && n === 0) return null
                  const active = filter === c
                  return (
                    <button key={c} type="button" aria-pressed={active} onClick={() => setFilter(c)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active ? 'border-forest-700 bg-forest-700 text-white' : 'border-line bg-surface text-fg hover:border-forest-700 hover:text-forest-700'}`}>
                      {g.filters[c]} <span className={active ? 'text-white/75' : 'text-fg-muted'}>({n})</span>
                    </button>
                  )
                })}
              </div>
              <p className="text-sm text-fg-muted" aria-live="polite">{format(g.count, { count: shown.length })}</p>
            </div>

            {shown.length === 0 ? <p className="mt-10 text-fg-muted">{g.emptyFilter}</p> : (
              <ul data-reveal="stagger" className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
                {shown.map((p, i) => (
                  <li key={p.id} className="break-inside-avoid">
                    <figure className="gallery-thumb card-hover group overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-card)] ring-1 ring-line">
                      <a href={p.image_url} onClick={(e) => { e.preventDefault(); setOpen(i) }} aria-label={`${g.open}${p.caption ? ` : ${p.caption}` : ''}`} className="block overflow-hidden">
                        <img src={p.image_url} alt={p.caption ?? ''} loading="lazy" decoding="async"
                          className="w-full" />
                      </a>
                      {(p.caption || p.taken_on) && (
                        <figcaption className="flex items-start justify-between gap-3 p-4 text-sm">
                          <span className="font-medium text-fg">{p.caption}</span>
                          <span className="shrink-0 text-fg-muted">{g.filters[p.category]}{p.taken_on ? ` · ${formatDateFr(p.taken_on)}` : ''}</span>
                        </figcaption>
                      )}
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <section className="container-page pb-16 sm:pb-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-[var(--radius-card)] bg-forest-50 p-8 ring-1 ring-forest-100 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl sm:text-3xl">{g.cta.title}</h2>
            <p className="mt-2 text-fg-muted">{g.cta.text}</p>
          </div>
          <ButtonLink to="/contact" variant="primary">{g.cta.button}</ButtonLink>
        </div>
      </section>

      {open !== null && shown[open] && (
        <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </>
  )
}

/** Tant qu'aucune photo n'est publiée : message d'attente et emplacements marqués « [À compléter] ». */
function EmptyGallery() {
  const g = useT().gallery
  return (
    <div>
      <div className="max-w-2xl">
        <h2 className="text-3xl sm:text-4xl">{g.emptyTitle}</h2>
        <p className="mt-3 text-lg text-fg-muted">{g.emptyText}</p>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3" aria-hidden="true">
        {CATEGORIES.concat(CATEGORIES.slice(0, 2)).map((c, i) => (
          <li key={i} className="grid aspect-[4/3] place-items-center rounded-[var(--radius-card)] border-2 border-dashed border-line bg-muted/50 p-4 text-center">
            <div className="space-y-2">
              <svg viewBox="0 0 24 24" className="mx-auto size-8 text-fg-muted/60" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-8 8" /></svg>
              <p className="text-sm font-medium text-fg-muted">{g.slot} · {g.filters[c]}</p>
              <Placeholder />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Lightbox({ photos, index, onIndex, onClose }: { photos: GalleryPhoto[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const g = useT().gallery
  const p = photos[index]
  const touchX = useRef(0)
  const go = useCallback((d: number) => onIndex((index + d + photos.length) % photos.length), [index, photos.length, onIndex])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [go, onClose])
  const btn = 'grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25'
  return (
    <div role="dialog" aria-modal="true" aria-label={p.caption ?? g.hero.title} className="lightbox fixed inset-0 z-50 flex flex-col bg-ink/90 p-4 backdrop-blur-sm sm:p-8" onClick={onClose}>
      <div className="flex justify-end">
        <button type="button" className={btn} aria-label={g.close} onClick={onClose} autoFocus>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center gap-3" onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) }}>
        {photos.length > 1 && <button type="button" className={`${btn} shrink-0`} aria-label={g.prev} onClick={() => go(-1)}><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 6-6 6 6 6" /></svg></button>}
        <figure className="flex max-h-full min-w-0 flex-col items-center">
          <img key={p.id} src={p.image_url} alt={p.caption ?? ''} className="lightbox-img max-h-[78svh] w-auto max-w-full rounded-xl object-contain" />
          {(p.caption || p.taken_on) && (
            <figcaption className="mt-3 text-center text-white/90">
              {p.caption}{p.taken_on && <span className="text-white/60">{p.caption ? ' · ' : ''}{formatDateFr(p.taken_on)}</span>}
            </figcaption>
          )}
        </figure>
        {photos.length > 1 && <button type="button" className={`${btn} shrink-0`} aria-label={g.next} onClick={() => go(1)}><svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m9 6 6 6-6 6" /></svg></button>}
      </div>
      <p className="mt-3 text-center text-sm text-white/60">{index + 1} / {photos.length}</p>
    </div>
  )
}
