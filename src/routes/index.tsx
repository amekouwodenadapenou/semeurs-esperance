import { HeroBackdrop } from '~/components/illustrations/HeroBackdrop'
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
import { FloatingNav } from '~/components/layout/Header'
import { MottoIcon } from '~/components/MottoIcon'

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
      <FloatingNav />
      <Hero />
      <HomeTicker />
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
type ProfileSpot = { pos: 'a' | 'b' | 'c' | 'd' | 'e'; delay: number }

/* 5 photos rondes « photo de profil », entières, réparties autour du texte (ordinateur). */
const PROFILES: ProfileSpot[] = [
  { pos: 'a', delay: 100 },
  { pos: 'b', delay: 260 },
  { pos: 'c', delay: 180 },
  { pos: 'd', delay: 340 },
  { pos: 'e', delay: 420 },
]

/** Icône « communauté » du bouton Nous rejoindre. */
function CommunityIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.5c.6-3.2 3-5.2 6-5.2s5.4 2 6 5.2" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.4c2.6-.3 4.6 1.4 5 4.4" />
    </svg>
  )
}

/** Avatar par défaut, comme une photo de profil WhatsApp sans image. */
function DefaultAvatar() {
  return (
    <svg viewBox="0 0 212 212" className="profile-default" aria-hidden="true">
      <path fill="currentColor" d="M106 26c-24 0-43 19.5-43 43.6 0 24 19 43.5 43 43.5s43-19.5 43-43.5C149 45.5 130 26 106 26Zm0 98c-39 0-75 20-90 52.6A105.7 105.7 0 0 0 106 212c37.5 0 70.5-19.6 89.7-35.4C181 144 145 124 106 124Z" />
    </svg>
  )
}

/** Photo ronde façon profil : la photo si elle existe, sinon l'avatar par défaut. */
function Profile({ src }: { src?: string }) {
  return src ? <img src={src} alt="" loading="eager" decoding="async" className="size-full object-cover" /> : <DefaultAvatar />
}

/** Bandeau défilant de nos domaines d'action, sous la barre de navigation. */
function HomeTicker() {
  const h = useT().home.hero
  const items = h.ticker.split(' · ')
  return (
    <div className="home-ticker">
      <div className="home-ticker-track">
        {[0, 1].map((copy) => (
          <ul key={copy} className="home-ticker-list" aria-label={copy === 0 ? h.tickerLabel : undefined} aria-hidden={copy === 1 ? true : undefined}>
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ))}
      </div>
    </div>
  )
}

function Hero() {
  const t = useT()
  const h = t.home.hero
  const photos = Object.values(t.home.heroPhotos) as string[]
  return (
    <section className="hero hero-scene" aria-labelledby="hero-titre">
      <HeroBackdrop videoUrl={t.home.heroVideo.url || undefined} />
      <div className="hero-stage">
        <div className="hero-grid">
          <div className="hero-copy">
            {/* Téléphone, tablette et petit ordinateur : les 5 photos en rangée au-dessus du titre, le Président (1re photo) au centre */}
            <ul className="hero-strip" aria-hidden="true">
              {[1, 3, 0, 2, 4].map((k) => photos[k]).map((src, i) => (
                <li key={i} className="hero-strip-item profile" style={{ ['--d' as string]: `${120 + i * 110}ms` }}><Profile src={src} /></li>
              ))}
            </ul>
            <h1 id="hero-titre" className="hero-title hero-rise" style={{ ['--d' as string]: '0ms' }}>
              <span className="text-primary">{h.title}</span><span className="text-flame-500">{h.titleAccent}</span>
            </h1>
            <p className="hero-subtitle hero-rise" style={{ ['--d' as string]: '160ms' }}>{h.subtitle}</p>
            <p className="hero-lead hero-rise" style={{ ['--d' as string]: '240ms' }}>{h.description}</p>
            <div className="hero-actions hero-rise" style={{ ['--d' as string]: '320ms' }}>
              <ButtonLink to="/faire-un-don" variant="donate" size="lg" className="hero-btn"><HeartIcon /> {h.donate}</ButtonLink>
              <ButtonLink to="/devenir-membre" variant="secondary" size="lg" className="hero-btn"><CommunityIcon /> {h.join}</ButtonLink>
            </div>
            <p className="hero-partner hero-rise" style={{ ['--d' as string]: '400ms' }}>
              <Link to="/contact" hash="partenariat" className="partner-pill">
                {h.partner}
                <span className="partner-arrow" aria-hidden="true"><ArrowIcon className="size-4" /></span>
              </Link>
            </p>
            <ul className="hero-trust hero-rise" style={{ ['--d' as string]: '480ms' }}>
              {h.trust.split(' · ').map((item, i) => (
                <li key={item} className="trust-item" style={{ ['--i' as string]: i }}>
                  <span className="trust-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3 5 6v5.5c0 4.3 3 7.8 7 9.5 4-1.7 7-5.2 7-9.5V6l-7-3Z" />
                      <path className="trust-check" d="m8.8 12.2 2.3 2.3 4.3-4.6" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Grand écran : les 5 photos autour du texte centré */}
          <div className="hero-art">
            <ul className="hero-circles" aria-label={h.photosLabel}>
              {PROFILES.map((c, i) => (
                <li key={c.pos} className={`hero-circle is-${c.pos}`} style={{ ['--d' as string]: `${c.delay}ms` }}>
                  <div className="hero-circle-in profile"><Profile src={photos[i]} /></div>
                </li>
              ))}
            </ul>
          </div>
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
  const chip = { education: 'bg-flame-50 text-flame-700', water: 'bg-forest-50 text-forest-700', advocacy: 'bg-forest-50 text-forest-700' }
  return (
    <section aria-labelledby="actions-titre" className="container-page section">
      <SectionHeader id="actions-titre" eyebrow={a.eyebrow} title={a.title} text={a.text} />
      <ul className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-3">
        {items.slice(0, 3).map((item) => (
          <li key={item.id} className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-lift)]">
            <Visual imageUrl={item.image_url} category={item.category} alt={item.title} />
            <div className="flex flex-1 flex-col p-7">
              {item.tag && <span className={`w-fit rounded-lg px-3 py-1 text-[0.82rem] font-semibold leading-snug ${chip[item.category]}`}>{item.tag}</span>}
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
        <circle cx="24" cy="24" r="24" fill="var(--color-flame-300)" />
        <path d="M24 10v28M16 19h16" stroke="var(--color-ink)" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    )
  if (name === 'hope')
    return (
      <svg {...common}>
        <circle cx="24" cy="24" r="24" fill="var(--color-forest-100)" />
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
    <section aria-labelledby="valeurs-titre" className="bg-forest-50">
      <div className="container-page section">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
          <SectionHeader id="valeurs-titre" eyebrow={v.eyebrow} title={v.title} text={v.text} />
          <div className="rounded-[var(--radius-card)] bg-forest-900 p-8 text-cream lg:justify-self-end">
            <p className="text-lg font-bold uppercase tracking-[0.1em] text-flame-300 sm:text-xl">{v.motto}</p>
            <p className="sr-only">{t.common.org.motto}</p>
            <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-4" aria-hidden="true">
              {t.values.motto.items.map((it, i) => (
                <li key={it.title} className="flex items-center gap-3">
                  <MottoIcon index={i} className="size-12 bg-white/10 text-flame-300 ring-1 ring-white/20" />
                  <span className="font-display text-2xl text-white sm:text-3xl">{it.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <ul className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-3">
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
              <li key={s} className="rounded-full border border-forest-300 bg-surface px-4 py-1.5 text-sm font-medium text-forest-700">{s}</li>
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
      <div className="mt-8 sm:mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr_1fr]">
        <article className="relative flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-flame-700 p-8 text-white sm:p-10">
          <svg viewBox="0 0 200 200" className="pointer-events-none absolute -bottom-28 -right-20 size-64 opacity-20" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => {
              const a = Math.PI + (i / 13) * Math.PI
              return <line key={i} x1={rnd(100 + 46 * Math.cos(a))} y1={rnd(100 + 46 * Math.sin(a))} x2={rnd(100 + 96 * Math.cos(a))} y2={rnd(100 + 96 * Math.sin(a))} stroke="var(--color-flame-300)" strokeWidth="4" strokeLinecap="round" />
            })}
            <circle cx="100" cy="100" r="38" fill="var(--color-flame-300)" />
          </svg>
          <HeartIcon className="size-9 text-flame-300" />
          <h3 className="mt-6 text-3xl !text-white">{e.donate.title}</h3>
          <p className="relative mt-3 flex-1 text-white/90">{e.donate.text}</p>
          <ButtonLink to="/faire-un-don" variant="light" size="lg" className="relative mt-8 w-fit">{e.donate.cta} <ArrowIcon /></ButtonLink>
        </article>
        <article className="card flex flex-col p-8">
          <h3 className="text-2xl">{e.volunteer.title}</h3>
          <p className="mt-3 flex-1 text-fg-muted">{e.volunteer.text}</p>
          <ButtonLink to="/devenir-membre" variant="donate" className="mt-8 w-fit">{e.volunteer.cta} <ArrowIcon /></ButtonLink>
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
      <section aria-labelledby="partenaires-titre" className="container-page pb-12 sm:pb-16">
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
    <section aria-labelledby="partenaires-titre" className="container-page pb-12 sm:pb-16">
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
        <ul className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-3">
          {items.map((item) => <li key={item.id}><NewsCard item={item} /></li>)}
        </ul>
      </div>
    </section>
  )
}
