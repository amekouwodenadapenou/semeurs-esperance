import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { getTeam } from '~/lib/content'
import { PageHero, SectionHeader } from '~/components/ui/Section'
import { Value, withPlaceholders } from '~/components/ui/Placeholder'
import { PagePhoto } from '~/components/PagePhoto'

export const Route = createFileRoute('/a-propos')({
  loader: () => getTeam(),
  head: pageHead('/a-propos', (t) => t.about.seo),
  component: AboutPage,
})

function initials(name: string) {
  return name.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map((w) => w[0]).join('')
}

function AboutPage() {
  const team = Route.useLoaderData()
  const t = useT()
  const a = t.about
  const addr = t.common.org.address
  const identity: Array<[string, React.ReactNode]> = [
    [a.identity.form, a.identity.formValue],
    [a.identity.duration, a.identity.durationValue],
    [a.identity.founded, a.identity.foundedValue],
    [a.identity.seat, `${addr.line1}, ${addr.line2}, ${addr.city}`],
    [a.identity.registration, <Value value={t.settings.legal.registration} />],
    [a.identity.zones, <Value value={t.settings.zones} />],
    [a.identity.beneficiaries, a.identity.beneficiariesValue],
  ]

  return (
    <>
      <PageHero eyebrow={a.hero.eyebrow} title={a.hero.title} lead={a.hero.lead}
        aside={<PagePhoto name="a-propos" className="rounded-[var(--radius-card)]" />} />

      {/* Histoire + étapes */}
      <section className="container-page section grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <SectionHeader eyebrow={a.story.eyebrow} title={a.story.title} />
          <div className="mt-6 space-y-5 text-lg text-fg-muted">
            <p>{a.story.p1}</p>
            <p>{a.story.p2}</p>
          </div>
        </div>
        <div>
          <h3 className="text-2xl">{a.timeline.title}</h3>
          <ol className="mt-8 space-y-0 border-l-2 border-flame-300 pl-8">
            {a.timeline.items.map((it) => (
              <li key={it.date} className="relative pb-10 last:pb-0">
                <span className="absolute -left-[2.6rem] top-1 size-5 rounded-full border-4 border-bg bg-flame-500" aria-hidden="true" />
                <p className="text-sm font-semibold uppercase tracking-wider text-primary">{it.date}</p>
                <p className="mt-1 font-display text-xl">{it.title}</p>
                <p className="mt-1 text-fg-muted">{it.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Vision */}
      <section className="bg-forest-900 text-cream">
        <div className="container-page section grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow !text-flame-300">{a.vision.eyebrow}</p>
            <h2 className="mt-3 text-4xl !text-white sm:text-5xl">{a.vision.title}</h2>
            <blockquote className="mt-8 border-l-4 border-flame-500 pl-6">
              <p className="font-display text-2xl text-white sm:text-3xl">{a.vision.quote}</p>
              <footer className="mt-3 text-cream/70">— {a.vision.ref}</footer>
            </blockquote>
          </div>
          <div className="space-y-5 self-end text-lg text-cream/80">
            <p>{a.vision.p1}</p>
            <p>{a.vision.p2}</p>
          </div>
        </div>
      </section>

      {/* Carte d'identité + chiffres clés */}
      <section className="container-page section grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div data-reveal="up" className="card p-8 sm:p-10">
          <h2 className="text-3xl">{a.identity.title}</h2>
          <dl className="mt-6 divide-y divide-line">
            {identity.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-fg-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-[var(--radius-card)] bg-forest-50 p-8 sm:p-10">
          <h2 className="text-3xl">{a.figures.title}</h2>
          <ul className="mt-6 space-y-6">
            {a.figures.items.map((f, i) => (
              <li key={i}>
                <p className="font-display text-3xl text-forest-700">{withPlaceholders(f.value)}</p>
                <p className="mt-1 text-fg-muted">{withPlaceholders(f.label)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Équipe */}
      <section aria-labelledby="equipe" className="bg-muted">
        <div className="container-page section">
          <SectionHeader id="equipe" eyebrow={a.team.eyebrow} title={a.team.title} text={a.team.text} />
          <ul data-reveal="stagger" className="mt-8 sm:mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
            {team.map((m) => { const photo = m.photo_url || founderPhoto(m.name, t.settings.teamPhotos); return (
              <li key={m.id} className="card overflow-hidden">
                {photo ? (
                  <img src={photo} alt={m.name} loading="lazy" className="aspect-square w-full object-cover" />
                ) : (
                  <div className="grid aspect-square place-items-center bg-cream-deep" role="img" aria-label={a.team.photoPending}>
                    <span className="grid size-16 place-items-center rounded-full bg-surface font-display text-2xl text-primary sm:size-24 sm:text-3xl">{initials(m.name)}</span>
                    <span className="sr-only">{a.team.photoPending}</span>
                  </div>
                )}
                <div className="p-4 sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary sm:text-sm">{m.role}</p>
                  <p className="mt-1 font-display text-base sm:text-xl">{m.name}</p>
                </div>
              </li>
            )})}
          </ul>
        </div>
      </section>
    </>
  )
}

/** Photo d'un fondateur : celle de l'administration en priorité, sinon celle du site (clé = un mot du nom, en majuscules). */
function founderPhoto(name: string, photos: Record<string, string> = {}) {
  const n = name.toUpperCase()
  const key = Object.keys(photos).find((k) => photos[k] && n.includes(k))
  return key ? photos[key] : undefined
}
