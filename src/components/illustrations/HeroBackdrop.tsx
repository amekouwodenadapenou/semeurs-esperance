/**
 * Arrière-plan du visuel d'accueil : un vert profond en dégradé, une lumière
 * douce, et de rares graines orange qui rappellent l'action et la chaleur
 * de l'association.
 *
 * Tout est léger, animé seulement par `transform` et `opacity`. Si une vraie
 * vidéo est fournie depuis l'administration, elle passe par-dessus, sous un
 * voile vert.
 */
import { useEffect, useState } from 'react'

const GRAIN_URL =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

/** Graines orange qui flottent lentement, du côté des photos (ordinateur). */
const SEEDS = [
  { x: '56%', y: '14%', s: 7, d: '0s', t: '14s' },
  { x: '95%', y: '46%', s: 6, d: '-4s', t: '17s' },
  { x: '60%', y: '86%', s: 8, d: '-9s', t: '15s' },
  { x: '47%', y: '95%', s: 5, d: '-6s', t: '19s' },
]

export function HeroBackdrop({ videoUrl }: { videoUrl?: string }) {
  // Pas de vidéo pour les visiteurs en mode « économie de données ».
  const [saveData, setSaveData] = useState(true)
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    setSaveData(Boolean(c?.saveData))
  }, [])

  return (
    <div className="bd" aria-hidden="true">
      <div className="bd-light" />
      <div className="bd-warm" />

      {SEEDS.map((s, i) => (
        <span key={i} className="bd-seed" style={{ left: s.x, top: s.y, width: s.s, height: s.s, animationDelay: s.d, animationDuration: s.t }} />
      ))}

      {/* Afrique façonnée dans une photo d'enfants (Adobe Stock sous licence), aux couleurs du site */}
      <img className="bd-africa" src="/photos/hero-afrique-1160.webp" srcSet="/photos/hero-afrique-640.webp 640w, /photos/hero-afrique-1160.webp 1160w"
        sizes="(min-width: 1024px) 50vw, 90vw" width={1160} height={1060} alt="" decoding="async" fetchPriority="low" />

      {videoUrl && !saveData && <video className="bd-video" src={videoUrl} autoPlay muted loop playsInline preload="metadata" />}

      <div className="bd-grain" style={{ backgroundImage: GRAIN_URL }} />
      <div className="bd-veil" />
    </div>
  )
}
