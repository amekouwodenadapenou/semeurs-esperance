import { createFileRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { isPlaceholder, useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { PageHero, SectionHeader } from '~/components/ui/Section'
import { Value } from '~/components/ui/Placeholder'
import { ButtonLink, ArrowIcon } from '~/components/ui/Button'
import { CopyButton } from '~/components/CopyButton'
import { PagePhoto } from '~/components/PagePhoto'

export const Route = createFileRoute('/faire-un-don')({
  head: pageHead('/faire-un-don', (t) => t.donate.seo),
  component: DonatePage,
})

function Row({ label, value, copy }: { label: string; value: string; copy?: { label: string; done: string } }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3 first:border-t-0">
      <dt className="text-sm text-fg-muted">{label}</dt>
      <dd className="flex items-center gap-2 font-semibold">
        <Value value={value} />
        {copy && !isPlaceholder(value) && <CopyButton value={value} label={copy.label} done={copy.done} />}
      </dd>
    </div>
  )
}

function MeanCard({ title, text, accent, children }: { title: string; text: string; accent: string; children?: ReactNode }) {
  return (
    <article className="card flex flex-col p-7">
      <div className="flex items-center gap-3">
        <span className={`size-3 rounded-full ${accent}`} aria-hidden="true" />
        <h3 className="text-2xl">{title}</h3>
      </div>
      <p className="mt-3 text-fg-muted">{text}</p>
      {children && <dl className="mt-5">{children}</dl>}
    </article>
  )
}

function DonatePage() {
  const t = useT()
  const d = t.donate
  const s = t.settings.donate
  const m = d.means
  const copy = { label: m.copy, done: m.copied }
  const hasCampaign = !isPlaceholder(s.campaignTitle)
  return (
    <>
      <PageHero eyebrow={d.hero.eyebrow} title={d.hero.title} lead={d.hero.lead}
        aside={<PagePhoto name="faire-un-don" className="rounded-[var(--radius-card)]" />} />

      {/* Campagne en cours */}
      <section className="container-page pt-14">
        <div className={`rounded-[var(--radius-card)] p-8 sm:p-10 ${hasCampaign ? 'bg-flame-700 text-white' : 'border-2 border-dashed border-line'}`}>
          <span className={`text-sm font-semibold uppercase tracking-[0.14em] ${hasCampaign ? 'text-flame-300' : 'text-primary'}`}>{d.campaign.badge}</span>
          <h2 className={`mt-2 text-3xl ${hasCampaign ? '!text-white' : ''}`}><Value value={s.campaignTitle} /></h2>
          <p className={`mt-3 text-lg ${hasCampaign ? 'text-white/90' : 'text-fg-muted'}`}><Value value={s.campaignText} /></p>
        </div>
      </section>

      {/* Moyens de paiement */}
      <section aria-labelledby="moyens" className="container-page section">
        <SectionHeader id="moyens" eyebrow={m.eyebrow} title={m.title} />
        <div data-reveal="stagger" className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-2">
          <MeanCard title={m.tmoney.title} text={m.tmoney.text} accent="bg-flame-500">
            <Row label={m.number} value={s.tmoneyNumber} copy={copy} />
            <Row label={m.name} value={s.tmoneyName} />
          </MeanCard>
          <MeanCard title={m.flooz.title} text={m.flooz.text} accent="bg-flame-500">
            <Row label={m.number} value={s.floozNumber} copy={copy} />
            <Row label={m.name} value={s.floozName} />
          </MeanCard>
          <MeanCard title={m.bank.title} text={m.bank.text} accent="bg-forest-500">
            <Row label={m.bank.bank} value={s.bankName} />
            <Row label={m.bank.holder} value={s.bankHolder} />
            <Row label={m.bank.account} value={s.bankAccount} copy={copy} />
            <Row label={m.bank.swift} value={s.bankSwift} copy={copy} />
          </MeanCard>
          <MeanCard title={m.cash.title} text={m.cash.text} accent="bg-forest-500">
            <Row label={t.contact.info.title} value={`${t.common.org.address.line1}, ${t.common.org.address.city}`} />
          </MeanCard>
        </div>

        <div className="mt-8 flex flex-col items-start gap-5 rounded-[var(--radius-card)] bg-forest-50 p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h3 className="text-2xl">{d.notify.title}</h3>
            <p className="mt-2 text-fg-muted">{d.notify.text}</p>
          </div>
          <ButtonLink to="/contact" search={{ sujet: 'Don' }} variant="primary" size="lg">{d.notify.cta} <ArrowIcon /></ButtonLink>
        </div>
      </section>

      {/* Usage des dons */}
      <section aria-labelledby="usage" className="bg-muted">
        <div className="container-page section">
          <SectionHeader id="usage" eyebrow={d.usage.eyebrow} title={d.usage.title} />
          <ul data-reveal="stagger" className="mt-8 sm:mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {d.usage.items.map((it, i) => (
              <li key={it.title} className="card p-7">
                <span className="font-display text-4xl text-flame-500">0{i + 1}</span>
                <h3 className="mt-3 text-xl">{it.title}</h3>
                <p className="mt-2 text-fg-muted">{it.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Transparence */}
      <section aria-labelledby="transparence" className="container-page section">
        <SectionHeader id="transparence" eyebrow={d.transparency.eyebrow} title={d.transparency.title} />
        <ul data-reveal="stagger" className="mt-8 sm:mt-10 grid gap-6 md:grid-cols-3">
          {d.transparency.items.map((it) => (
            <li key={it.title} className="rounded-[var(--radius-card)] border border-forest-300 bg-forest-50 p-7">
              <svg viewBox="0 0 24 24" className="size-8 text-forest-700" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
              <h3 className="mt-4 text-xl">{it.title}</h3>
              <p className="mt-2 text-fg-muted">{it.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8 sm:mt-10 text-center">
          <ButtonLink to="/contact" hash="partenariat" variant="outline" size="lg">{t.common.cta.partner}</ButtonLink>
        </div>
      </section>
    </>
  )
}
