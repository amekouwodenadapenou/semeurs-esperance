import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useT } from '~/i18n'
import { Logo } from '~/components/ui/Logo'
import { ButtonLink, HeartIcon } from '~/components/ui/Button'
import { mainNav } from './nav'
import { useScrolled } from '~/lib/reveal'

export function Header() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  useEffect(() => setOpen(false), [pathname])
  // Sur ordinateur, la page d'accueil utilise la barre flottante (FloatingNav).
  const isHome = pathname === '/'
  const scrolled = useScrolled()

  return (
    <header className={`site-header sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md ${scrolled || open ? 'is-scrolled' : ''} ${isHome ? 'lg:hidden' : ''}`}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        {t.common.nav.skip}
      </a>
      <div className="container-page flex h-18 items-center justify-between gap-2 sm:gap-4">
        <Link to="/" aria-label={`${t.common.org.name} — ${t.common.nav.home}`} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.slice(1).map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="nav-link whitespace-nowrap px-1.5 py-2 text-[0.9rem] xl:px-2.5 xl:text-base"
                  activeProps={{ className: 'is-active' }}
                >
                  {t.common.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden md:block lg:hidden 2xl:block">
            <ButtonLink to="/devenir-membre" variant="outline">{t.common.nav.join}</ButtonLink>
          </div>
          <ButtonLink to="/faire-un-don" variant="donate" className="!h-10 !px-2.5 !text-[0.8rem] min-[360px]:!px-3.5 min-[360px]:!text-sm sm:!h-11 sm:!px-5 sm:!text-[0.95rem]">
            <HeartIcon className="hidden size-4 sm:block" /> {t.common.nav.donate}
          </ButtonLink>
          <button
            type="button"
            className="grid size-10 shrink-0 place-items-center min-[360px]:size-11 rounded-full border border-line bg-surface lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? t.common.nav.close : t.common.nav.menu}</span>
            <svg viewBox="0 0 24 24" className="menu-icon size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line className="l1" x1="4" y1="7" x2="20" y2="7" /><line className="l2" x1="4" y1="12" x2="20" y2="12" /><line className="l3" x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </div>

      <nav id="menu-mobile" aria-label="Navigation mobile" className={`mobile-menu lg:hidden ${open ? 'border-t border-line' : ''}`} data-open={open} inert={!open}>
        <div>
          <ul className="container-page flex flex-col py-3">
            {mainNav.map((item, i) => (
              <li key={item.to} style={{ ['--i' as string]: i }}>
                <Link
                  to={item.to}
                  className="block rounded-xl px-3 py-3 text-lg font-medium text-fg hover:bg-muted"
                  activeProps={{ className: '!text-primary' }}
                  activeOptions={{ exact: item.to === '/' }}
                >
                  {t.common.nav[item.key]}
                </Link>
              </li>
            ))}
            <li className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2" style={{ ['--i' as string]: mainNav.length }}>
              <ButtonLink to="/devenir-membre" variant="outline" size="lg">{t.common.nav.joinLong}</ButtonLink>
              <ButtonLink to="/faire-un-don" variant="donate" size="lg"><HeartIcon /> {t.common.nav.donate}</ButtonLink>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  )
}

/**
 * Barre de navigation flottante de la page d'accueil (ordinateur) : posée en
 * haut du visuel d'accueil, elle reste collée en haut de l'écran au défilement.
 */
export function FloatingNav() {
  const t = useT()
  const scrolled = useScrolled(80)
  return (
    <div className={`floating-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="mx-auto max-w-[78rem] px-6">
        <div className="floating-nav-bar flex h-15 items-center justify-between gap-2 rounded-full bg-surface/95 py-2 pl-4 pr-2 xl:gap-4 xl:pl-5 shadow-[var(--shadow-lift)] ring-1 ring-line/60 backdrop-blur-md">
          <Link to="/" aria-label={`${t.common.org.name} — ${t.common.nav.home}`} className="shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Navigation principale">
            <ul className="flex items-center gap-1">
              {mainNav.slice(1).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="nav-link whitespace-nowrap px-1 py-2 text-[0.9rem] xl:px-2.5 xl:text-base" activeProps={{ className: 'is-active' }}>
                    {t.common.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <div className="hidden 2xl:block"><ButtonLink to="/devenir-membre" variant="outline">{t.common.nav.join}</ButtonLink></div>
            <ButtonLink to="/faire-un-don" variant="donate" className="whitespace-nowrap"><HeartIcon className="size-4" /> {t.common.nav.donate}</ButtonLink>
          </div>
        </div>
      </div>
    </div>
  )
}
