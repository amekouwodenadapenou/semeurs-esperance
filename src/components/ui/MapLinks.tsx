import { useState } from 'react'
import { useT } from '~/i18n'
import { mapLinks } from '~/lib/maps'

/** Boutons d'itinéraire Google Maps et Waze vers le siège. */
export function MapButtons({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const t = useT()
  const l = mapLinks(t.settings.contact)
  const cls =
    tone === 'dark'
      ? 'border-white/30 text-white hover:bg-white/10'
      : 'border-line text-primary hover:border-primary hover:bg-forest-50'
  const size = tone === 'dark' ? 'px-3 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
  const btn = `inline-flex items-center gap-1.5 rounded-full border font-semibold transition-colors ${size} ${cls}`
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a href={l.google} target="_blank" rel="noopener" className={btn}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
        {t.common.mapGoogle}
      </a>
      <a href={l.waze} target="_blank" rel="noopener" className={btn}>
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l18-8-8 18-2-8-8-2z" /></svg>
        {t.common.mapWaze}
      </a>
    </div>
  )
}

/**
 * Carte Google intégrée, chargée seulement au clic : la page reste légère
 * pour les visiteurs sur mobile avec une connexion lente. Sans JavaScript, le lien ouvre Google Maps.
 */
export function MapEmbed() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const l = mapLinks(t.settings.contact)
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-forest-50">
      {open ? (
        <iframe title={t.common.mapTitle} src={l.embed} className="block h-64 w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <a href={l.google} target="_blank" rel="noopener" onClick={(e) => { e.preventDefault(); setOpen(true) }} className="flex h-40 w-full flex-col items-center justify-center gap-2 text-sm font-semibold text-primary transition-colors hover:bg-forest-100">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" /><path d="M9 4v14M15 6v14" /></svg>
          {t.common.mapShow}
        </a>
      )}
    </div>
  )
}
