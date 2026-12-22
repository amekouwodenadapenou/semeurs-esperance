import { Link } from '@tanstack/react-router'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useT, isPlaceholder } from '~/i18n'
import { Logo } from '~/components/ui/Logo'
import { Placeholder, Value } from '~/components/ui/Placeholder'
import { ArrowIcon, ButtonLink, HeartIcon } from '~/components/ui/Button'
import { submitNewsletter } from '~/lib/forms'
import { mainNav } from './nav'

/* Icônes au trait pour les coordonnées. */
function Icon({ name }: { name: 'pin' | 'phone' | 'mail' }) {
  const paths: Record<typeof name, ReactNode> = {
    pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
    phone: <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
  }
  return (
    <svg viewBox="0 0 24 24" className="mt-1 size-4.5 shrink-0 text-flame-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

/* Logos des réseaux sociaux (pleins, dans un rond). */
const SOCIAL_ICONS: Record<string, ReactNode> = {
  facebook: <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9Z" />,
  instagram: <path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM12 4.6c2.4 0 2.7 0 3.6.1 2.4.1 3.6 1.3 3.7 3.7.1 1 .1 1.2.1 3.6s0 2.7-.1 3.6c-.1 2.4-1.3 3.6-3.7 3.7-1 .1-1.2.1-3.6.1s-2.7 0-3.6-.1c-2.4-.1-3.6-1.3-3.7-3.7-.1-1-.1-1.2-.1-3.6s0-2.7.1-3.6C4.8 6 6 4.8 8.4 4.7c1-.1 1.2-.1 3.6-.1Z" />,
  linkedin: <path d="M7.2 9.3H4.6V19h2.6V9.3ZM5.9 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5.4 4.3H8.8V19h2.6v-5c0-1.4.5-2.4 1.8-2.4 1.2 0 1.6.9 1.6 2.3V19h2.6v-5.6c0-2.8-1.5-4.3-3.6-4.3-1.6 0-2.3.9-2.6 1.5V9.3Z" />,
  youtube: <path d="M21 8.2c-.2-1.3-.9-2-2.2-2.2C17 5.7 12 5.7 12 5.7s-5 0-6.8.3C3.9 6.2 3.2 6.9 3 8.2 2.8 9.6 2.8 12 2.8 12s0 2.4.2 3.8c.2 1.3.9 2 2.2 2.2 1.8.3 6.8.3 6.8.3s5 0 6.8-.3c1.3-.2 2-.9 2.2-2.2.2-1.4.2-3.8.2-3.8s0-2.4-.2-3.8ZM10.3 14.8V9.2l4.7 2.8-4.7 2.8Z" />,
}

function ColumnTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-base font-bold !text-flame-300">{children}</h2>
}

/** Bandeau d'appel en haut du pied de page : vagues vertes et ruban orange. */
function FooterCta() {
  const t = useT()
  const f = t.common.footer
  return (
    <section aria-labelledby="appel-pied" className="footer-cta">
      <svg className="footer-cta-art" viewBox="0 0 1440 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M760 0 C 900 110 1120 40 1440 150 L1440 0 Z" className="fc-light" />
        <path d="M0 250 C 170 190 280 330 440 300 C 590 272 640 430 780 560 L0 560 Z" className="fc-mid" />
        <path d="M0 0 L0 120 C 120 150 210 90 320 40 C 360 22 400 8 430 0 Z" className="fc-dark" />
        <path d="M1440 230 C 1300 270 1240 390 1080 430 C 980 456 900 520 860 560 L1440 560 Z" className="fc-dark" />
        <path d="M1000 560 C 1150 470 1290 470 1440 410 L1440 446 C 1310 496 1190 500 1066 560 Z" className="fc-ribbon" />
      </svg>
      <div className="container-page relative text-center">
        <h2 id="appel-pied" className="footer-cta-title !text-white">{f.ctaTitle}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-white/90 sm:text-xl">{f.ctaText}</p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink to="/faire-un-don" variant="donate" size="lg"><HeartIcon /> {t.common.cta.donate} <ArrowIcon /></ButtonLink>
          <ButtonLink to="/contact" hash="partenariat" variant="outlineLight" size="lg">{t.common.cta.partner}</ButtonLink>
        </div>
      </div>
      {/* vague de transition vers le pied de page */}
      <svg className="footer-cta-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 90 L0 52 C 280 6 540 78 840 50 C 1090 26 1270 2 1440 22 L1440 90 Z" />
      </svg>
    </section>
  )
}

/** Lettre d'information : l'inscription arrive dans les messages de l'administration. */
function Newsletter() {
  const n = useT().common.footer.newsletter
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'invalid' | 'error'>('idle')
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setState('sending')
    try {
      const res = await submitNewsletter({ data: { email: String(form.get('email') ?? ''), website: String(form.get('website') ?? ''), subject: n.subject, message: n.message } })
      setState(res.ok ? 'ok' : res.error === 'invalid' ? 'invalid' : 'error')
    } catch {
      setState('error')
    }
  }
  if (state === 'ok') return <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 font-medium text-white" role="status">{n.ok}</p>
  return (
    <form className="mt-4 flex flex-wrap gap-2" onSubmit={onSubmit} noValidate>
      <label htmlFor="pied-email" className="sr-only">{n.label}</label>
      <input
        id="pied-email" name="email" type="email" required autoComplete="email" placeholder={n.placeholder}
        className="h-12 min-w-0 flex-1 rounded-full border border-white/25 bg-white/10 px-5 text-white placeholder:text-white/65 focus:border-flame-300 focus:outline-none"
        aria-invalid={state === 'invalid' || undefined}
      />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <button type="submit" disabled={state === 'sending'} className="inline-flex h-12 shrink-0 items-center rounded-full bg-accent px-5 font-semibold text-white transition-colors hover:bg-flame-600 disabled:opacity-70">
        {state === 'sending' ? n.sending : n.submit}
      </button>
      {(state === 'invalid' || state === 'error') && <p className="basis-full mt-2 text-sm text-flame-300" role="alert">{state === 'invalid' ? n.invalid : n.error}</p>}
    </form>
  )
}

export function Footer() {
  const t = useT()
  const f = t.common.footer
  const a = t.common.org.address
  const st = t.settings
  const socials = Object.entries(st.social).filter(([, url]) => !isPlaceholder(url))
  const year = new Date().getFullYear()
  const linkCls = 'text-white/80 transition-colors hover:text-white'
  const actions = [
    { slug: 'education', label: f.actionLinks.education },
    { slug: 'eau-potable', label: f.actionLinks.water },
    { slug: 'sensibilisation', label: f.actionLinks.advocacy },
  ]

  return (
    <footer>
      <FooterCta />
      <div className="relative overflow-hidden bg-forest-900 text-white">
        <svg className="footer-swirl" viewBox="0 0 600 600" aria-hidden="true">
          <path d="M600 40 C 430 120 360 260 420 400 C 470 520 560 560 600 600 Z" />
          <path d="M600 200 C 520 260 500 360 540 460 C 560 520 590 560 600 600 Z" />
        </svg>
        <div className="container-page relative grid grid-cols-2 gap-x-6 gap-y-8 pt-6 pb-8 sm:grid-cols-3 lg:grid-cols-[1.7fr_0.9fr_0.9fr_1fr_1.5fr] lg:gap-x-8 lg:pb-10">
          {/* Présentation et coordonnées */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Logo tone="light" />
            <p className="mt-4 text-lg font-bold">{t.common.org.motto}</p>
            <svg viewBox="0 0 130 22" className="mt-1 h-4 w-28 text-flame-500" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true">
              <path d="M4 17 C 40 6 92 3 124 6 C 96 9 60 13 30 19" />
            </svg>
            <ul className="mt-3 space-y-2 text-[0.95rem] leading-snug text-white/85">
              <li className="flex gap-3">
                <Icon name="pin" />
                <address className="not-italic">{a.line1}, {a.line2}, {a.city}</address>
              </li>
              <li className="flex gap-3">
                <Icon name="phone" />
                <span><span className="sr-only">{f.phone} : </span>{isPlaceholder(st.contact.phone) ? <Placeholder label={f.phone} /> : <Value value={st.contact.phone} href={`tel:${st.contact.phone.replace(/\s/g, '')}`} />}</span>
              </li>
              <li className="flex gap-3">
                <Icon name="mail" />
                <span><span className="sr-only">{f.email} : </span>{isPlaceholder(st.contact.email) ? <Placeholder label={f.email} /> : <Value value={st.contact.email} href={`mailto:${st.contact.email}`} />}</span>
              </li>
            </ul>
            <div className="mt-4">
              {socials.length === 0 ? (
                <Placeholder label={f.social} />
              ) : (
                <ul className="flex gap-3" aria-label={f.social}>
                  {socials.map(([name, url]) => (
                    <li key={name}>
                      <a href={url} target="_blank" rel="noopener" aria-label={name} className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-flame-500">
                        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">{SOCIAL_ICONS[name]}</svg>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Découvrir */}
          <nav aria-label={f.explore}>
            <ColumnTitle>{f.explore}</ColumnTitle>
            <ul className="mt-3 space-y-2">
              {mainNav.map((i) => (
                <li key={i.to}><Link to={i.to} className={linkCls}>{t.common.nav[i.key]}</Link></li>
              ))}
            </ul>
          </nav>

          {/* Nos actions et S'engager : l'un sous l'autre sur téléphone, côte à côte ensuite */}
          <div className="space-y-8 sm:contents">
          <nav aria-label={f.actions}>
            <ColumnTitle>{f.actions}</ColumnTitle>
            <ul className="mt-3 space-y-2">
              {actions.map((it) => (
                <li key={it.slug}><Link to="/nos-actions" hash={it.slug} className={linkCls}>{it.label}</Link></li>
              ))}
              <li><Link to="/actualites" className={linkCls}>{t.common.nav.news}</Link></li>
            </ul>
          </nav>

          {/* S'engager */}
          <nav aria-label={f.engage}>
            <ColumnTitle>{f.engage}</ColumnTitle>
            <ul className="mt-3 space-y-2">
              <li><Link to="/faire-un-don" className={linkCls}>{t.common.nav.donate}</Link></li>
              <li><Link to="/devenir-membre" className={linkCls}>{t.common.nav.joinLong}</Link></li>
              <li><Link to="/contact" hash="partenariat" className={linkCls}>{t.common.cta.partner}</Link></li>
              <li><Link to="/contact" className={linkCls}>{t.common.nav.contact}</Link></li>
            </ul>
          </nav>
          </div>

          {/* Lettre d'information */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <ColumnTitle>{f.newsletter.title}</ColumnTitle>
            <p className="mt-3 text-white/80">{f.newsletter.text}</p>
            <Newsletter />
          </div>
        </div>

        {/* Bas de page */}
        <div className="container-page relative">
          <div className="flex flex-col gap-4 border-t border-white/15 py-5 text-sm text-white/70 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <p>© {year} {t.common.org.name}. {f.rights}</p>
              <p>{f.registration} <Value value={st.legal.registration} /></p>
            </div>
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <li><Link to="/mentions-legales" className={linkCls}>{f.legal}</Link></li>
              <li><Link to="/confidentialite" className={linkCls}>{f.privacy}</Link></li>
              <li><Link to="/admin" className={linkCls} rel="nofollow">{f.admin}</Link></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
