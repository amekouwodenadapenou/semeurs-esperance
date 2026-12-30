import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useT, isPlaceholder } from '~/i18n'
import { Logo } from '~/components/ui/Logo'
import { WhatsAppIcon, waLink } from '~/components/ui/Placeholder'
import { ArrowIcon, ButtonLink, HeartIcon } from '~/components/ui/Button'

/* Logos des réseaux sociaux (pleins, dans un rond). */
const SOCIAL_ICONS: Record<string, ReactNode> = {
  facebook: <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9Z" />,
  instagram: <path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.9-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM12 4.6c2.4 0 2.7 0 3.6.1 2.4.1 3.6 1.3 3.7 3.7.1 1 .1 1.2.1 3.6s0 2.7-.1 3.6c-.1 2.4-1.3 3.6-3.7 3.7-1 .1-1.2.1-3.6.1s-2.7 0-3.6-.1c-2.4-.1-3.6-1.3-3.7-3.7-.1-1-.1-1.2-.1-3.6s0-2.7.1-3.6C4.8 6 6 4.8 8.4 4.7c1-.1 1.2-.1 3.6-.1Z" />,
  linkedin: <path d="M7.2 9.3H4.6V19h2.6V9.3ZM5.9 5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5.4 4.3H8.8V19h2.6v-5c0-1.4.5-2.4 1.8-2.4 1.2 0 1.6.9 1.6 2.3V19h2.6v-5.6c0-2.8-1.5-4.3-3.6-4.3-1.6 0-2.3.9-2.6 1.5V9.3Z" />,
  youtube: <path d="M21 8.2c-.2-1.3-.9-2-2.2-2.2C17 5.7 12 5.7 12 5.7s-5 0-6.8.3C3.9 6.2 3.2 6.9 3 8.2 2.8 9.6 2.8 12 2.8 12s0 2.4.2 3.8c.2 1.3.9 2 2.2 2.2 1.8.3 6.8.3 6.8.3s5 0 6.8-.3c1.3-.2 2-.9 2.2-2.2.2-1.4.2-3.8.2-3.8s0-2.4-.2-3.8ZM10.3 14.8V9.2l4.7 2.8-4.7 2.8Z" />,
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
      <div data-reveal="up" className="container-page relative text-center">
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

export function Footer() {
  const t = useT()
  const f = t.common.footer
  const st = t.settings
  const nav = t.common.nav
  const year = new Date().getFullYear()
  const socials = Object.entries(st.social).filter(([, url]) => !isPlaceholder(url))
  const firstWhatsApp = isPlaceholder(st.contact.whatsapp) ? null : st.contact.whatsapp.split(/[\/,]/)[0]?.trim()
  const email = isPlaceholder(st.contact.email) ? null : st.contact.email
  const link = 'inline-block text-[1.05rem] text-white/90 transition-[color,transform] duration-300 hover:translate-x-1 hover:text-flame-300'
  const circle = 'grid size-11 place-items-center rounded-full border border-white/35 text-white transition-[color,background-color,border-color,transform] duration-300 hover:-translate-y-1 hover:border-flame-300 hover:bg-flame-500'

  const columns: Array<{ title: string; items: Array<{ label: string; to?: string; hash?: string; href?: string; external?: boolean }> }> = [
    { title: f.groups.association, items: [
      { label: nav.about, to: '/a-propos' }, { label: nav.values, to: '/nos-valeurs' },
      { label: nav.actions, to: '/nos-actions' }, { label: nav.projects, to: '/nos-projets' }, { label: nav.news, to: '/actualites' }, { label: nav.gallery, to: '/galerie' },
    ] },
    { title: f.groups.engage, items: [
      { label: nav.donate, to: '/faire-un-don' }, { label: nav.joinLong, to: '/devenir-membre' },
      { label: t.common.cta.partner, to: '/contact', hash: 'partenariat' },
    ] },
    { title: f.groups.contact, items: [
      { label: f.write, to: '/contact' },
      ...(firstWhatsApp ? [{ label: f.whatsapp, href: waLink(firstWhatsApp), external: true }] : []),
      { label: f.find, to: '/contact', hash: 'carte' },
    ] },
    { title: f.groups.info, items: [
      { label: f.legal, to: '/mentions-legales' }, { label: f.privacy, to: '/confidentialite' }, { label: f.admin, to: '/admin' },
    ] },
  ]

  return (
    <footer>
      <FooterCta />
      <div className="bg-forest-900 text-white">
        <div data-reveal="fade" className="container-page grid grid-cols-2 gap-x-6 gap-y-10 pt-12 pb-10 lg:grid-cols-[1.2fr_repeat(4,1fr)] lg:gap-8 lg:pt-16 lg:pb-14">
          <div className="col-span-2 flex flex-col items-start gap-8 lg:col-span-1 lg:justify-between">
            <Logo tone="light" />
            <ButtonLink to="/faire-un-don" variant="donate"><HeartIcon /> {nav.donate}</ButtonLink>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="text-sm font-medium !text-white/60">{col.title}</h2>
              <ul className="mt-5 space-y-3.5">
                {col.items.map((i) => (
                  <li key={i.label}>
                    {i.href ? (
                      <a href={i.href} target="_blank" rel="noopener" className={link}>{i.label}</a>
                    ) : (
                      <Link to={i.to!} hash={i.hash} className={link} rel={i.to === '/admin' ? 'nofollow' : undefined}>{i.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bas de page */}
        <div className="container-page">
          <div className="flex flex-col gap-5 border-t border-white/15 pt-6 pb-24 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between lg:pb-8 lg:pr-20">
            <div className="space-y-1">
              <p>© {year} {t.common.org.name}</p>
              {!isPlaceholder(st.legal.registration) && <p>{f.registration} {st.legal.registration}</p>}
            </div>
            <ul className="flex flex-wrap gap-3" aria-label={f.social}>
              {firstWhatsApp && (
                <li><a href={waLink(firstWhatsApp)} target="_blank" rel="noopener" aria-label={f.whatsapp} className={circle}><WhatsAppIcon size={18} /></a></li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`} aria-label={f.emailUs} className={circle}>
                    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>
                  </a>
                </li>
              )}
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noopener" aria-label={name} className={circle}>
                    <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden="true">{SOCIAL_ICONS[name]}</svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
