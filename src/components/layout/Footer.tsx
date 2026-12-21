import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useT } from '~/i18n'
import { Logo } from '~/components/ui/Logo'
import { Placeholder, Value } from '~/components/ui/Placeholder'
import { isPlaceholder } from '~/i18n'
import { mainNav } from './nav'

/* Petites icônes au trait, aux couleurs du texte. */
function Icon({ name }: { name: 'pin' | 'phone' | 'mail' | 'share' }) {
  const paths: Record<typeof name, ReactNode> = {
    pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
    phone: <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
    share: <><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" /><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4" /></>,
  }
  return (
    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-white/8 text-flame-300">
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths[name]}
      </svg>
    </span>
  )
}

function ColumnTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] !text-flame-300">{children}</h2>
}

export function Footer() {
  const t = useT()
  const f = t.common.footer
  const a = t.common.org.address
  const st = t.settings
  const socials = Object.entries(st.social).filter(([, url]) => !isPlaceholder(url))
  const motto = t.common.org.motto.split(' – ')
  const year = new Date().getFullYear()
  const linkCls = 'text-cream/75 transition-colors hover:text-white'

  return (
    <footer className="bg-forest-900 text-cream">
      <div className="container-page grid grid-cols-2 gap-x-8 gap-y-8 py-12 lg:grid-cols-12 lg:gap-x-10 lg:py-14">
        {/* Présentation */}
        <div className="col-span-2 lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm leading-relaxed text-cream/75">{f.about}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={t.home.values.motto}>
            {motto.map((word) => (
              <li key={word} className="rounded-full border border-flame-300/35 px-3.5 py-1 font-display text-sm text-flame-300">{word}</li>
            ))}
          </ul>
        </div>

        {/* Découvrir */}
        <nav aria-label={f.explore} className="lg:col-span-2 lg:col-start-5">
          <ColumnTitle>{f.explore}</ColumnTitle>
          <ul className="mt-5 space-y-3">
            {mainNav.map((i) => (
              <li key={i.to}><Link to={i.to} className={linkCls}>{t.common.nav[i.key]}</Link></li>
            ))}
          </ul>
        </nav>

        {/* S'engager */}
        <nav aria-label={f.engage} className="lg:col-span-3">
          <ColumnTitle>{f.engage}</ColumnTitle>
          <ul className="mt-5 space-y-3">
            <li><Link to="/faire-un-don" className={linkCls}>{t.common.nav.donate}</Link></li>
            <li><Link to="/devenir-membre" className={linkCls}>{t.common.nav.joinLong}</Link></li>
            <li><Link to="/contact" hash="partenariat" className={linkCls}>{t.common.cta.partner}</Link></li>
          </ul>
        </nav>

        {/* Nous trouver */}
        <div className="col-span-2 lg:col-span-3">
          <ColumnTitle>{f.contact}</ColumnTitle>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed text-cream/75">
            <li className="flex gap-3">
              <Icon name="pin" />
              <address className="not-italic">
                {a.line1}<br />{a.line2}<br /><span className="text-cream">{a.city}</span>
              </address>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="phone" />
              <span><span className="sr-only">{f.phone} : </span>{isPlaceholder(st.contact.phone) ? <Placeholder label={f.phone} /> : <Value value={st.contact.phone} href={`tel:${st.contact.phone.replace(/\s/g, '')}`} />}</span>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="mail" />
              <span><span className="sr-only">{f.email} : </span>{isPlaceholder(st.contact.email) ? <Placeholder label={f.email} /> : <Value value={st.contact.email} href={`mailto:${st.contact.email}`} />}</span>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="share" />
              <span>
                <span className="sr-only">{f.social} : </span>
                {socials.length === 0 ? <Placeholder label={f.social} /> : socials.map(([name, url], i) => (
                  <span key={name}>{i > 0 && ' · '}<a href={url} className="capitalize underline-offset-2 hover:underline" rel="noopener" target="_blank">{name}</a></span>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bas de page */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-sm text-cream/55 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p>© {year} {t.common.org.name} · {t.common.org.tagline}</p>
            <p>{f.registration} <Value value={st.legal.registration} /></p>
          </div>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li><Link to="/mentions-legales" className={linkCls}>{f.legal}</Link></li>
            <li><Link to="/confidentialite" className={linkCls}>{f.privacy}</Link></li>
            <li><Link to="/admin" className={linkCls} rel="nofollow">{f.admin}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
