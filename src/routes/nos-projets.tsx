import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { format, useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { getProjects } from '~/lib/content'
import { formatDateFr } from '~/lib/dates'
import type { GalleryCategory, Project } from '~/lib/types'
import { PageHero } from '~/components/ui/Section'
import { Placeholder } from '~/components/ui/Placeholder'

export const Route = createFileRoute('/nos-projets')({
  loader: () => getProjects(),
  head: pageHead('/nos-projets', (t) => t.projects.seo),
  component: ProjectsPage,
})

const CATEGORIES: GalleryCategory[] = ['education', 'water', 'advocacy', 'association']

function ProjectsPage() {
  const projects = Route.useLoaderData()
  const p = useT().projects
  const [filter, setFilter] = useState<GalleryCategory | 'all'>('all')
  const shown = useMemo(() => (filter === 'all' ? projects : projects.filter((x) => x.category === filter)), [projects, filter])

  return (
    <>
      <PageHero eyebrow={p.hero.eyebrow} title={p.hero.title} lead={p.hero.lead} />

      <section className="container-page section">
        {projects.length === 0 ? <EmptyProjects /> : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label={p.filters.label} className="flex flex-wrap gap-2">
                {(['all', ...CATEGORIES] as const).map((c) => {
                  const n = c === 'all' ? projects.length : projects.filter((x) => x.category === c).length
                  if (c !== 'all' && n === 0) return null
                  const active = filter === c
                  return (
                    <button key={c} type="button" aria-pressed={active} onClick={() => setFilter(c)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active ? 'border-forest-700 bg-forest-700 text-white' : 'border-line bg-surface text-fg hover:border-forest-700 hover:text-forest-700'}`}>
                      {p.filters[c]} <span className={active ? 'text-white/75' : 'text-fg-muted'}>({n})</span>
                    </button>
                  )
                })}
              </div>
              <p className="text-sm text-fg-muted" aria-live="polite">{format(p.count, { count: shown.length })}</p>
            </div>
            {shown.length === 0 ? <p className="mt-10 text-fg-muted">{p.emptyFilter}</p> : (
              <ul data-reveal="stagger" className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {shown.map((x, i) => <ProjectCard key={x.id} project={x} i={i} />)}
              </ul>
            )}
          </>
        )}
      </section>

      <Steps />

    </>
  )
}

function ProjectCard({ project: x, i }: { project: Project; i: number }) {
  const p = useT().projects
  const [open, setOpen] = useState(false)
  const long = (x.description ?? '').length > 220
  return (
    <li className="card card-hover group flex flex-col overflow-hidden" style={{ ['--i' as string]: i }}>
      <div className="card-media relative aspect-[4/3] overflow-hidden bg-muted">
        {x.image_url
          ? <img src={x.image_url} alt={x.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          : <div className="grid h-full place-items-center text-fg-muted/60"><svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-8 8" /></svg></div>}
        <span className="absolute left-4 top-4 rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">{p.filters[x.category]}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl">{x.title}</h3>
        <dl className="mt-3 space-y-1 text-sm text-fg-muted">
          {x.location && <div className="flex gap-1.5"><dt className="font-semibold text-fg">{p.labels.location} :</dt><dd>{x.location}</dd></div>}
          {x.completed_on && <div className="flex gap-1.5"><dt className="font-semibold text-fg">{p.labels.date} :</dt><dd>{formatDateFr(x.completed_on)}</dd></div>}
          {x.beneficiaries && <div className="flex gap-1.5"><dt className="font-semibold text-fg">{p.labels.beneficiaries} :</dt><dd>{x.beneficiaries}</dd></div>}
        </dl>
        {x.summary && <p className="mt-4 font-medium text-fg">{x.summary}</p>}
        {x.description && (
          <>
            <p className={`mt-3 whitespace-pre-line text-fg-muted ${long && !open ? 'line-clamp-4' : ''}`}>{x.description}</p>
            {long && <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-2 self-start text-sm font-semibold text-primary hover:underline">{open ? p.labels.less : p.labels.more}</button>}
          </>
        )}
      </div>
    </li>
  )
}

/** Tant qu'aucun projet n'est publié : message honnête et emplacements marqués « [À compléter] ». */
function EmptyProjects() {
  const p = useT().projects
  return (
    <div>
      <div data-reveal="up" className="max-w-2xl">
        <h2 className="text-3xl sm:text-4xl">{p.emptyTitle}</h2>
        <p className="mt-3 text-lg text-fg-muted">{p.emptyText}</p>
      </div>
      <ul data-reveal="stagger" className="mt-8 grid gap-5 sm:grid-cols-3" aria-label={p.emptyNote}>
        {(['education', 'water', 'advocacy'] as const).map((c, i) => (
          <li key={c} style={{ ['--i' as string]: i }} className="grid aspect-[5/2] sm:aspect-[4/3] place-items-center rounded-[var(--radius-card)] border-2 border-dashed border-line bg-muted/50 p-4 text-center">
            <div className="space-y-2">
              <p className="font-semibold text-fg">{p.filters[c]}</p>
              <Placeholder />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-fg-muted">{p.emptyNote}</p>
    </div>
  )
}

function Steps() {
  const s = useT().projects.steps
  return (
    <section className="bg-muted">
      <div className="container-page section">
        <h2 data-reveal="up" className="text-3xl sm:text-4xl">{s.title}</h2>
        <ol data-reveal="stagger" className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.items.map((it, i) => (
            <li key={it.title} style={{ ['--i' as string]: i }} className="card p-6">
              <span className="grid size-10 place-items-center rounded-full bg-flame-500 font-display text-lg font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 text-xl">{it.title}</h3>
              <p className="mt-2 text-fg-muted">{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
