import { rnd } from '~/components/illustrations'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { getActions, getNews, getPartners } from '~/lib/content'
import { assemblyEvent } from '~/lib/assembly'
import type { ActionItem, NewsItem, Partner } from '~/lib/types'
import { Visual } from '~/components/ActionVisual'
import { NewsCard } from '~/components/NewsCard'
import { SectionHeader } from '~/components/ui/Section'
import { ButtonLink, ArrowIcon, HeartIcon } from '~/components/ui/Button'
import { withPlaceholders } from '~/components/ui/Placeholder'
import { HeroIllustration, MottoMedallion } from '~/components/illustrations'

export const Route = createFileRoute('/')({
  loader: async () => {
    const [actions, news, partners] = await Promise.all([getActions(), getNews({ data: 2 }), getPartners()])
    return { actions, news, partners }
  },
  head: pageHead('/', (t) => t.home.seo),
  component: HomePage,
})

function HomePage() {
  const { actions, news, partners } = Route.useLoaderData()
  const t = useT()
  const items = [assemblyEvent(t.news.assembly.text, t.news.assembly.title), ...news].slice(0, 3)
  return (
    <>
      <Hero />
      <Intro />
      <Actions items={actions} />
      <Values />
      <Engage />
      <Partners items={partners} />
      <LatestNews items={items} />
    </>
  )
}

/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Visuel d'accueil, inspiré des grandes pages d'accueil épurées : titre centré,  */
/* entouré de cercles (photos, couleurs, illustration) qui apparaissent l'un     */
/* après l'autre puis flottent doucement ; bandeau défilant de nos actions.       */
/* -------------------------------------------------------------------------- */
type Tone = 'gold' | 'flame' | 'aqua' | 'cream' | 'forest'
type BubbleSpec = { x: number; y: number; size: number; delay: number; photo?: number; tone?: Tone; scene?: boolean }

/* Positions en % de chaque colonne latérale (x, y = centre du cercle ; size = % de la largeur). */
const LEFT: BubbleSpec[] = [
  { x: 52, y: 50, size: 86, delay: 150, scene: true },
  { x: 16, y: 13, size: 30, delay: 450, photo: 0, tone: 'gold' },
  { x: 84, y: 87, size: 32, delay: 650, photo: 1, tone: 'flame' },
  { x: 90, y: 12, size: 9, delay: 900, tone: 'gold' },
  { x: 9, y: 82, size: 7, delay: 1000, tone: 'aqua' },
]
const RIGHT: BubbleSpec[] = [
  { x: 44, y: 22, size: 50, delay: 300, photo: 2, tone: 'aqua' },
  { x: 76, y: 60, size: 40, delay: 550, photo: 3, tone: 'gold' },
  { x: 30, y: 84, size: 34, delay: 750, photo: 4, tone: 'flame' },
  { x: 88, y: 18, size: 11, delay: 950, tone: 'flame' },
  { x: 8, y: 52, size: 8, delay: 1050, tone: 'cream' },
]

function Silhouette() {
  return (
    <svg viewBox="0 0 40 40" className="hero-silhouette" aria-hidden="true">
      <circle cx="20" cy="15" r="7" fill="currentColor" />
      <path d="M6 36 C8 26 14 23 20 23 C26 23 32 26 34 36Z" fill="currentColor" />
    </svg>
  )
}

function Bubble({ spec, photos, motto, alt }: { spec: BubbleSpec; photos: string[]; motto: string[]; alt: string }) {
  const { x, y, size, delay, photo, tone, scene } = spec
  const src = photo !== undefined ? photos[photo] : undefined
  const kind = scene ? 'is-scene' : photo !== undefined ? 'is-photo' : 'is-dot'
  return (
    <li className={`hero-bubble ${kind}`}
      style={{ left: `${x}%`, top: `${y}%`, width: `${size}%`, ['--d' as string]: `${delay}ms`, ['--float' as string]: `${6 + (delay % 5)}s` }}>
      <div className={`hero-bubble-in tone-${tone ?? 'cream'}`}>
        {scene && <HeroIllustration title={alt} motto={motto} className="size-full" />}
        {photo !== undefined && (src ? <img src={src} alt="" loading="eager" decoding="async" /> : <Silhouette />)}
        {/* voile de couleur qui passe sur la photo de temps en temps */}
        {photo !== undefined && <span className="hero-bubble-veil" aria-hidden="true" />}
      </div>
    </li>
  )
}

function Hero() {
  const t = useT()
  const h = t.home.hero
  const motto = t.common.org.motto.split(' – ')
  const photos = Object.values(t.home.heroPhotos) as string[]
  const ticker = h.ticker.split(' · ')
  return (
    <section className="hero hero-green" aria-labelledby="hero-titre">
      <div className="hero-stage">
        <ul className="hero-cluster is-left" aria-label={h.photosLabel}>
          {LEFT.map((b, i) => <Bubble key={i} spec={b} photos={photos} motto={motto} alt={h.illustrationAlt} />)}
        </ul>

        <div className="hero-copy">
          {/* Téléphone et tablette : rangée de cercles autour du médaillon */}
          <div className="hero-strip" aria-hidden="true">
            {[0, 1].map((i) => (
              <span key={i} className={`hero-strip-item is-${i === 0 ? 'far' : 'near'} tone-${i === 0 ? 'gold' : 'flame'}`} style={{ ['--d' as string]: `${300 + i * 150}ms` }}>
                {photos[i] ? <img src={photos[i]} alt="" /> : <Silhouette />}
              </span>
            ))}
            <span className="hero-strip-item is-center" style={{ ['--d' as string]: '100ms' }}>
              <MottoMedallion motto={motto} className="size-full" />
            </span>
            {[2, 3].map((i) => (
              <span key={i} className={`hero-strip-item is-${i === 2 ? 'near' : 'far'} tone-${i === 2 ? 'aqua' : 'gold'}`} style={{ ['--d' as string]: `${450 + i * 150}ms` }}>
                {photos[i] ? <img src={photos[i]} alt="" /> : <Silhouette />}
              </span>
            ))}
          </div>

          <h1 id="hero-titre" className="hero-title hero-rise font-semibold !text-white" style={{ ['--d' as string]: '0ms' }}>
            {h.title}{' '}
            <span className="block text-gold-300">{h.titleAccent}</span>
          </h1>
          <p className="hero-lead hero-gap hero-rise text-cream/85" style={{ ['--d' as string]: '150ms' }}>{h.mission}</p>
          <p className="hero-lead hero-rise mt-2 text-white" style={{ ['--d' as string]: '250ms' }}>
            <strong className="font-semibold text-gold-300">{h.approachLabel}</strong> {h.approach}
          </p>
          <div className="hero-gap hero-rise flex justify-center gap-2.5 sm:gap-3" style={{ ['--d' as string]: '350ms' }}>
            <ButtonLink to="/faire-un-don" variant="donate" size="lg" className="hero-btn"><HeartIcon /> {h.donate}</ButtonLink>
            <ButtonLink to="/devenir-membre" variant="outlineLight" size="lg" className="hero-btn">{h.join}</ButtonLink>
          </div>
          <p className="hero-partner hero-rise mt-4" style={{ ['--d' as string]: '450ms' }}>
            <Link to="/contact" hash="partenariat" className="font-semibold text-gold-300 hover:underline">
              {h.partner} <ArrowIcon className="ml-1 inline-block size-3.5 align-[-0.1em]" />
            </Link>
          </p>
          <p className="hero-trust hero-rise mt-2 items-center justify-center gap-2 text-cream/75" style={{ ['--d' as string]: '500ms' }}>
            <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-gold-300" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
            {h.trust}
          </p>
        </div>

        <ul className="hero-cluster is-right" aria-hidden="true">
          {RIGHT.map((b, i) => <Bubble key={i} spec={b} photos={photos} motto={motto} alt="" />)}
        </ul>
      </div>

      {/* Bandeau défilant */}
      <div className="hero-ticker">
        <div className="hero-ticker-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="hero-ticker-list" aria-label={copy === 0 ? h.tickerLabel : undefined} aria-hidden={copy === 1 ? true : undefined}>
              {ticker.map((item) => <li key={item}>{item}</li>)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}

function Intro() {
  const i = useT().home.intro
  return (
    <section className="bg-muted">
      <div className="container-page section grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow">{i.eyebrow}</p>
          <blockquote className="mt-5">
            <p className="font-display text-3xl leading-tight text-fg sm:text-[2.6rem]">{i.quote}</p>
            <footer className="mt-4 text-fg-muted">— {i.ref}</footer>
          </blockquote>
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-lg text-fg-muted sm:text-xl">{i.text}</p>
          <Link to="/a-propos" className="mt-6 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
            {i.link} <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  )
}

function Actions({ items }: { items: ActionItem[] }) {
  const a = useT().home.actions
  const chip = { education: 'bg-flame-50 text-flame-700', water: 'bg-aqua-50 text-aqua-700', advocacy: 'bg-forest-50 text-forest-700' }
  return (
    <section aria-labelledby="actions-titre" className="container-page section">
      <SectionHeader id="actions-titre" eyebrow={a.eyebrow} title={a.title} text={a.text} />
      <ul className="mt-14 grid gap-6 md:grid-cols-3">
        {items.slice(0, 3).map((item) => (
          <li key={item.id} className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-lift)]">
            <Visual imageUrl={item.image_url} category={item.category} />
            <div className="flex flex-1 flex-col p-7">
              {item.tag && <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${chip[item.category]}`}>{item.tag}</span>}
              <h3 className="mt-4 text-2xl">{item.title}</h3>
              <p className="mt-3 flex-1 text-fg-muted">{item.summary}</p>
              <Link to="/nos-actions" hash={item.slug} className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">
                {a.more} <span className="sr-only">: {item.title}</span>
                <ArrowIcon className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ValueIcon({ name }: { name: 'faith' | 'hope' | 'charity' }) {
  const common = { viewBox: '0 0 48 48', className: 'size-12', 'aria-hidden': true } as const
  if (name === 'faith')
    return (
      <svg {...common}>
        <circle cx="24" cy="24" r="24" fill="var(--color-gold-300)" />
        <path d="M24 10v28M16 19h16" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    )
  if (name === 'hope')
    return (
      <svg {...common}>
        <circle cx="24" cy="24" r="24" fill="var(--color-aqua-100)" />
        <path d="M12 31h24" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
        <path d="M17 31a7 7 0 0 1 14 0" fill="var(--color-flame-500)" />
        <path d="M24 13v5M14 18l3 3M34 18l-3 3" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    )
  return (
    <svg {...common}>
      <circle cx="24" cy="24" r="24" fill="var(--color-flame-100)" />
      <path d="M24 35s-10-6-10-13a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13z" fill="var(--color-flame-500)" />
    </svg>
  )
}

function Values() {
  const t = useT()
  const v = t.home.values
  const statutes = t.values.statutes.items.map((i) => i.title)
  const items = [
    { k: 'faith', d: v.faith },
    { k: 'hope', d: v.hope },
    { k: 'charity', d: v.charity },
  ] as const
  return (
    <section aria-labelledby="valeurs-titre" className="bg-aqua-50">
      <div className="container-page section">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <SectionHeader id="valeurs-titre" eyebrow={v.eyebrow} title={v.title} text={v.text} />
          <div className="rounded-[var(--radius-card)] bg-ink p-8 text-cream lg:justify-self-end">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold-300">{v.motto}</p>
            <p className="mt-2 font-display text-3xl text-white sm:text-4xl">{t.common.org.motto}</p>
          </div>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map(({ k, d }) => (
            <li key={k} className="card p-8">
              <ValueIcon name={k} />
              <h3 className="mt-6 text-2xl">{d.title}</h3>
              <p className="mt-3 text-fg-muted">{d.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-2" aria-label={t.values.statutes.title}>
            {statutes.map((s) => (
              <li key={s} className="rounded-full border border-aqua-300 bg-surface px-4 py-1.5 text-sm font-medium text-aqua-700">{s}</li>
            ))}
          </ul>
          <Link to="/nos-valeurs" className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary hover:underline">
            {v.link} <ArrowIcon />
          </Link>
        </div>
      </div>
    </section>
  )
}

function Engage() {
  const e = useT().home.engage
  return (
    <section aria-labelledby="engagement-titre" className="container-page section">
      <SectionHeader id="engagement-titre" eyebrow={e.eyebrow} title={e.title} />
      <div className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr_1fr]">
        <article className="relative flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-flame-600 p-8 text-white sm:p-10">
          <svg viewBox="0 0 200 200" className="pointer-events-none absolute -bottom-28 -right-20 size-64 opacity-20" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => {
              const a = Math.PI + (i / 13) * Math.PI
              return <line key={i} x1={rnd(100 + 46 * Math.cos(a))} y1={rnd(100 + 46 * Math.sin(a))} x2={rnd(100 + 96 * Math.cos(a))} y2={rnd(100 + 96 * Math.sin(a))} stroke="var(--color-gold-300)" strokeWidth="4" strokeLinecap="round" />
            })}
            <circle cx="100" cy="100" r="38" fill="var(--color-gold-300)" />
          </svg>
          <HeartIcon className="size-9 text-gold-300" />
          <h3 className="mt-6 text-3xl !text-white">{e.donate.title}</h3>
          <p className="relative mt-3 flex-1 text-white/90">{e.donate.text}</p>
          <ButtonLink to="/faire-un-don" variant="light" size="lg" className="relative mt-8 w-fit">{e.donate.cta} <ArrowIcon /></ButtonLink>
        </article>
        <article className="card flex flex-col p-8">
          <h3 className="text-2xl">{e.volunteer.title}</h3>
          <p className="mt-3 flex-1 text-fg-muted">{e.volunteer.text}</p>
          <ButtonLink to="/devenir-membre" variant="primary" className="mt-8 w-fit">{e.volunteer.cta} <ArrowIcon /></ButtonLink>
        </article>
        <article className="card flex flex-col p-8">
          <h3 className="text-2xl">{e.partner.title}</h3>
          <p className="mt-3 flex-1 text-fg-muted">{e.partner.text}</p>
          <ButtonLink to="/contact" hash="partenariat" variant="outline" className="mt-8 w-fit">{e.partner.cta} <ArrowIcon /></ButtonLink>
        </article>
      </div>
    </section>
  )
}

function Partners({ items }: { items: Partner[] }) {
  const t = useT()
  const p = t.home.partners
  if (items.length > 0)
    return (
      <section aria-labelledby="partenaires-titre" className="container-page pb-20 sm:pb-28">
        <h2 id="partenaires-titre" className="text-center text-2xl">{p.title}</h2>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
          {items.map((it) => {
            const content = it.logo_url
              ? <img src={it.logo_url} alt={it.name} loading="lazy" className="h-14 w-auto max-w-[180px] object-contain" />
              : <span className="font-display text-xl text-fg-muted">{it.name}</span>
            return <li key={it.id}>{it.website ? <a href={it.website} target="_blank" rel="noopener">{content}</a> : content}</li>
          })}
        </ul>
        <div className="mt-10 text-center">
          <ButtonLink to="/contact" hash="partenariat" variant="outline">{t.common.cta.partner}</ButtonLink>
        </div>
      </section>
    )
  return (
    <section aria-labelledby="partenaires-titre" className="container-page pb-20 sm:pb-28">
      <div className="flex flex-col items-start gap-6 rounded-[var(--radius-card)] border-2 border-dashed border-line px-8 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="partenaires-titre" className="text-2xl">{p.title}</h2>
          <p className="mt-2 text-fg-muted">{withPlaceholders(`${p.empty} [À compléter]`)}</p>
        </div>
        <ButtonLink to="/contact" hash="partenariat" variant="primary">{t.common.cta.partner}</ButtonLink>
      </div>
    </section>
  )
}

function LatestNews({ items }: { items: NewsItem[] }) {
  const n = useT().home.news
  return (
    <section aria-labelledby="actus-titre" className="bg-muted">
      <div className="container-page section">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader id="actus-titre" eyebrow={n.eyebrow} title={n.title} />
          <Link to="/actualites" className="inline-flex shrink-0 items-center gap-2 font-semibold text-primary hover:underline">
            {n.all} <ArrowIcon />
          </Link>
        </div>
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {items.map((item) => <li key={item.id}><NewsCard item={item} /></li>)}
        </ul>
      </div>
    </section>
  )
}
