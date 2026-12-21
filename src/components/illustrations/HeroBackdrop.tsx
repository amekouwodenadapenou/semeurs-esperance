/**
 * Arrière-plan du visuel d'accueil : un vert profond en dégradé, une lumière
 * douce, et quelques rameaux de feuilles très discrets dans les coins.
 * De rares graines orange rappellent l'action et la chaleur de l'association.
 *
 * Tout est en SVG léger, animé seulement par `transform` et `opacity`
 * (balancement lent des rameaux). Si une vraie vidéo est fournie depuis
 * l'administration, elle passe par-dessus, sous un voile vert.
 */
import { useEffect, useState } from 'react'

const GRAIN_URL =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

const r = (n: number) => Math.round(n * 10) / 10

/** Une feuille lancéolée, pointe vers le haut, base en (0, 0). */
const LEAF = 'M0 0 C9 -12 10 -34 0 -50 C-10 -34 -9 -12 0 0 Z'

type Pt = { x: number; y: number }

/**
 * Rameau : une tige courbe (Bézier quadratique) portant des feuilles
 * alternées, de plus en plus petites vers la pointe.
 */
function Branch({ from, ctrl, to, leaves, size, accent }: { from: Pt; ctrl: Pt; to: Pt; leaves: number; size: number; accent?: number[] }) {
  const items = Array.from({ length: leaves }, (_, i) => {
    const t = 0.14 + (i / leaves) * 0.86
    const mt = 1 - t
    const x = mt * mt * from.x + 2 * mt * t * ctrl.x + t * t * to.x
    const y = mt * mt * from.y + 2 * mt * t * ctrl.y + t * t * to.y
    const dx = 2 * mt * (ctrl.x - from.x) + 2 * t * (to.x - ctrl.x)
    const dy = 2 * mt * (ctrl.y - from.y) + 2 * t * (to.y - ctrl.y)
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90 // feuille alignée sur la tige
    const side = i % 2 ? 1 : -1
    const s = size * (1.05 - t * 0.55)
    return { x: r(x), y: r(y), rot: r(angle + side * 48), s: r(s), orange: accent?.includes(i) }
  })
  return (
    <g>
      <path d={`M${from.x} ${from.y} Q${ctrl.x} ${ctrl.y} ${to.x} ${to.y}`} className="bd-stem" />
      {items.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(${l.s})`}>
          <path d={LEAF} className={l.orange ? 'bd-leaf is-accent' : 'bd-leaf'} />
          <path d="M0 -2 L0 -44" className="bd-vein" />
        </g>
      ))}
      <g transform={`translate(${to.x} ${to.y}) rotate(${r((Math.atan2(to.y - ctrl.y, to.x - ctrl.x) * 180) / Math.PI + 90)}) scale(${r(size * 0.45)})`}>
        <path d={LEAF} className="bd-leaf" />
      </g>
    </g>
  )
}

/** Graines orange qui flottent lentement dans la lumière. */
const SEEDS = [
  { x: '18%', y: '24%', s: 7, d: '0s', t: '14s' },
  { x: '79%', y: '18%', s: 5, d: '-4s', t: '17s' },
  { x: '86%', y: '64%', s: 8, d: '-9s', t: '15s' },
  { x: '9%', y: '71%', s: 5, d: '-6s', t: '19s' },
  { x: '62%', y: '86%', s: 6, d: '-2s', t: '16s' },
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

      {/* Rameau principal, en haut à gauche */}
      <svg className="bd-branch is-tl" viewBox="0 0 420 420">
        <g className="bd-sway">
          <Branch from={{ x: -10, y: 40 }} ctrl={{ x: 170, y: 60 }} to={{ x: 330, y: 250 }} leaves={9} size={1.5} accent={[5]} />
          <Branch from={{ x: 60, y: -10 }} ctrl={{ x: 120, y: 120 }} to={{ x: 110, y: 230 }} leaves={5} size={1.05} />
        </g>
      </svg>

      {/* Rameau en bas à droite */}
      <svg className="bd-branch is-br" viewBox="0 0 420 420">
        <g className="bd-sway is-slow">
          <Branch from={{ x: 430, y: 400 }} ctrl={{ x: 250, y: 360 }} to={{ x: 110, y: 170 }} leaves={9} size={1.45} accent={[3]} />
          <Branch from={{ x: 380, y: 430 }} ctrl={{ x: 330, y: 300 }} to={{ x: 340, y: 190 }} leaves={5} size={1} />
        </g>
      </svg>

      {/* Jeune pousse discrète, en bas à gauche : la croissance */}
      <svg className="bd-branch is-bl" viewBox="0 0 200 200">
        <g className="bd-sway is-slow">
          <Branch from={{ x: 100, y: 210 }} ctrl={{ x: 96, y: 130 }} to={{ x: 112, y: 60 }} leaves={4} size={0.95} accent={[1]} />
        </g>
      </svg>

      {SEEDS.map((s, i) => (
        <span key={i} className="bd-seed" style={{ left: s.x, top: s.y, width: s.s, height: s.s, animationDelay: s.d, animationDuration: s.t }} />
      ))}

      {videoUrl && !saveData && <video className="bd-video" src={videoUrl} autoPlay muted loop playsInline preload="metadata" />}

      <div className="bd-grain" style={{ backgroundImage: GRAIN_URL }} />
      <div className="bd-veil" />
    </div>
  )
}
