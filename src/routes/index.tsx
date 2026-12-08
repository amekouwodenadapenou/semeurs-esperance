import { rnd } from '~/components/illustrations'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useT, getDictionary } from '~/i18n'
import { seo } from '~/lib/seo'
import { getLatestNews, type NewsItem } from '~/lib/news'
import { formatDateFr } from '~/lib/dates'
import { ButtonLink, ArrowIcon, HeartIcon } from '~/components/ui/Button'
import { withPlaceholders } from '~/components/ui/Placeholder'
import {
  HeroIllustration,
  EducationIllustration,
  WaterIllustration,
  AdvocacyIllustration,
  illustrations,
} from '~/components/illustrations'

const home = getDictionary().home

export const Route = createFileRoute('/')({
  loader: () => getLatestNews(),
  head: () => seo({ title: home.seo.title, description: home.seo.description, path: '/' }),
  component: HomePage,
})

function HomePage() {
  const news = Route.useLoaderData()
  return (
    <>
      <Hero />
      <Intro />
      <Actions />
      <Values />
      <Engage />
      <Partners />
      <LatestNews items={news} />
    </>
  )
}

/* -------------------------------------------------------------------------- */

function Hero() {
  const t = useT()
  const h = t.home.hero
  const motto = t.common.org.motto.split(' – ')
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-10 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-24 lg:pt-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-fg-muted">
            <span className="size-2 rounded-full bg-forest-500" aria-hidden="true" />
            {h.badge}
          </p>
          <h1 className="mt-6 text-[2.75rem] font-semibold sm:text-6xl lg:text-[4.6rem]">
            {h.title}
            <br />
            <span className="italic text-primary">{h.titleAccent}</span>
          </h1>
          <ul aria-label={t.home.values.motto} className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 font-display text-xl text-fg sm:text-2xl">
            {motto.map((word, i) => (
              <li key={word} className="flex items-center gap-3">
                {i > 0 && <span className="size-1.5 rounded-full bg-gold-500" aria-hidden="true" />}
                <span>{word}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-xl text-lg text-fg-muted sm:text-xl">{h.mission}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/faire-un-don" variant="donate" size="lg"><HeartIcon /> {h.donate}</ButtonLink>
            <ButtonLink to="/devenir-membre" variant="outline" size="lg">{h.join} <ArrowIcon /></ButtonLink>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[560px]">
          <HeroIllustration title={h.illustrationAlt} className="h-auto w-full" />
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

function SectionHeader({ eyebrow, title, text, id }: { eyebrow: string; title: string; text?: string; id: string }) {
  return (
    <div className="max-w-3xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-4xl sm:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-lg text-fg-muted">{text}</p>}
    </div>
  )
}

function Actions() {
  const a = useT().home.actions
  const cards = [
    { key: 'education', Img: EducationIllustration, data: a.education, chip: 'bg-flame-50 text-flame-700' },
    { key: 'eau-potable', Img: WaterIllustration, data: a.water, chip: 'bg-aqua-50 text-aqua-700' },
    { key: 'sensibilisation', Img: AdvocacyIllustration, data: a.advocacy, chip: 'bg-forest-50 text-forest-700' },
  ] as const
  return (
    <section aria-labelledby="actions-titre" className="container-page section">
      <SectionHeader id="actions-titre" eyebrow={a.eyebrow} title={a.title} text={a.text} />
      <ul className="mt-14 grid gap-6 md:grid-cols-3">
        {cards.map(({ key, Img, data, chip }) => (
          <li key={key} className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-lift)]">
            <Img className="aspect-[16/10] h-auto w-full" />
            <div className="flex flex-1 flex-col p-7">
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${chip}`}>{data.tag}</span>
              <h3 className="mt-4 text-2xl">{data.title}</h3>
              <p className="mt-3 flex-1 text-fg-muted">{data.text}</p>
              <Link to="/nos-actions" hash={key} className="mt-6 inline-flex items-center gap-2 font-semibold text-primary">
                {a.more} <span className="sr-only">: {data.title}</span>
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
  const statutes = ['Détermination', 'Solidarité', 'Égalité des chances', 'Engagement', 'Respect de la dignité']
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
          <ul className="flex flex-wrap gap-2" aria-label="Valeurs des statuts">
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

function Partners() {
  const t = useT()
  const p = t.home.partners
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
          {items.map((item) => {
            const Img = illustrations[item.illustration] ?? illustrations.hope
            return (
              <li key={item.id} className="card flex flex-col overflow-hidden">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                ) : (
                  <Img className="aspect-[16/10] h-auto w-full" />
                )}
                <div className="flex flex-1 flex-col p-7">
                  <div className="flex items-center gap-3 text-sm">
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${item.kind === 'event' ? 'bg-flame-50 text-flame-700' : 'bg-forest-50 text-forest-700'}`}>
                      {item.kind === 'event' ? n.event : n.article}
                    </span>
                    <time dateTime={item.date} className="text-fg-muted">{formatDateFr(item.date)}</time>
                  </div>
                  <h3 className="mt-4 text-xl">{item.title}</h3>
                  <p className="mt-3 flex-1 text-fg-muted">{withPlaceholders(item.excerpt)}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
