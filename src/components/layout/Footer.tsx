import { Link } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { Logo } from '~/components/ui/Logo'
import { Placeholder, Value } from '~/components/ui/Placeholder'
import { isPlaceholder } from '~/i18n'
import { mainNav } from './nav'

export function Footer() {
  const t = useT()
  const f = t.common.footer
  const a = t.common.org.address
  const st = t.settings
  const socials = Object.entries(st.social).filter(([, url]) => !isPlaceholder(url))
  const year = new Date().getFullYear()
  const linkCls = 'text-cream/75 hover:text-white transition-colors'

  return (
    <footer className="bg-ink text-cream">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-cream/75">{f.about}</p>
          <p className="mt-5 font-display text-lg italic text-gold-300">« {t.common.org.motto} »</p>
        </div>

        <nav aria-label={f.explore}>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] !text-gold-300">{f.explore}</h2>
          <ul className="mt-4 space-y-2.5">
            {mainNav.map((i) => (
              <li key={i.to}><Link to={i.to} className={linkCls}>{t.common.nav[i.key]}</Link></li>
            ))}
          </ul>
        </nav>

        <nav aria-label={f.engage}>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] !text-gold-300">{f.engage}</h2>
          <ul className="mt-4 space-y-2.5">
            <li><Link to="/faire-un-don" className={linkCls}>{t.common.nav.donate}</Link></li>
            <li><Link to="/devenir-membre" className={linkCls}>{t.common.nav.joinLong}</Link></li>
            <li><Link to="/contact" hash="partenariat" className={linkCls}>{t.common.cta.partner}</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.14em] !text-gold-300">{f.contact}</h2>
          <address className="mt-4 not-italic text-cream/75">
            {a.line1}<br />{a.line2}<br />{a.city}
          </address>
          <dl className="mt-4 space-y-1.5 text-sm text-cream/75">
            <div><dt className="inline">{f.phone} : </dt><dd className="inline"><Value value={st.contact.phone} href={`tel:${st.contact.phone.replace(/\s/g, '')}`} /></dd></div>
            <div><dt className="inline">{f.email} : </dt><dd className="inline"><Value value={st.contact.email} href={`mailto:${st.contact.email}`} /></dd></div>
            <div>
              <dt className="inline">{f.social} : </dt>
              <dd className="inline">
                {socials.length === 0 ? <Placeholder /> : socials.map(([name, url], i) => (
                  <span key={name}>{i > 0 && ' · '}<a href={url} className="capitalize underline-offset-2 hover:underline" rel="noopener" target="_blank">{name}</a></span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-cream/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {t.common.org.name}. {t.common.org.tagline}. {f.registration} <Value value={st.legal.registration} />
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link to="/mentions-legales" className={linkCls}>{f.legal}</Link></li>
            <li><Link to="/confidentialite" className={linkCls}>{f.privacy}</Link></li>
            <li><Link to="/admin" className={linkCls} rel="nofollow">{f.admin}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
