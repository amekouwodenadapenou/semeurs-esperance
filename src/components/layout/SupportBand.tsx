import { rnd } from '~/components/illustrations'
import { useT } from '~/i18n'
import { ButtonLink, HeartIcon } from '~/components/ui/Button'

/** Bandeau d'appel au don et au partenariat, présent sur toutes les pages. */
export function SupportBand() {
  const t = useT()
  return (
    <section aria-labelledby="appel-soutien" className="container-page pb-12 sm:pb-16">
      <div className="relative overflow-hidden rounded-[2rem] bg-forest-700 px-6 py-10 text-white sm:px-12 sm:py-12">
        <svg viewBox="0 0 400 400" className="pointer-events-none absolute -right-24 -top-24 size-[26rem] opacity-25" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2
            return <line key={i} x1={rnd(200 + 90 * Math.cos(a))} y1={rnd(200 + 90 * Math.sin(a))} x2={rnd(200 + 190 * Math.cos(a))} y2={rnd(200 + 190 * Math.sin(a))} stroke="var(--color-flame-500)" strokeWidth="4" strokeLinecap="round" />
          })}
          <circle cx="200" cy="200" r="70" fill="var(--color-flame-500)" />
        </svg>
        <div className="relative max-w-2xl">
          <p className="eyebrow !text-flame-300">{t.common.cta.eyebrow}</p>
          <h2 id="appel-soutien" className="mt-3 text-3xl !text-white sm:text-[2.6rem]">{t.common.cta.title}</h2>
          <p className="mt-4 text-lg text-white/85">{t.common.cta.text}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/faire-un-don" variant="donate" size="lg"><HeartIcon /> {t.common.cta.donate}</ButtonLink>
            <ButtonLink to="/contact" hash="partenariat" variant="light" size="lg">{t.common.cta.partner}</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
