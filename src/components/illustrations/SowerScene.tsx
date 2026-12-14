/**
 * Arrière-plan animé du visuel d'accueil, sur le fond vert du site :
 * la main du logo sème des graines dorées sur une terre de latérite labourée ;
 * les graines tombent dans les sillons et de jeunes pousses germent.
 * À l'horizon, sous un soleil levant : un baobab, des acacias, une école
 * et le château d'eau d'un forage — les réalités que l'association veut changer.
 *
 * Chaque plan est un élément séparé, animé uniquement par `transform` et
 * `opacity` (léger pour les téléphones). Si une vraie vidéo est fournie
 * depuis l'administration, elle passe par-dessus l'animation.
 */
import { useEffect, useState, type CSSProperties } from 'react'
import { Acacia, Baobab, GRAIN_URL, H, School, Shrub, W, WaterTower, rng } from './sceneParts'

const HORIZON = 640
const VP = { x: 1060, y: HORIZON } // point de fuite des sillons, sous le soleil
const FIELD_TOP = HORIZON + 4

/** Sillons en perspective : une ligne par sillon, du bas de l'écran vers le point de fuite. */
const FURROWS = Array.from({ length: 19 }, (_, i) => {
  const bx = -900 + i * 190 // position au bas de l'écran
  const t = (FIELD_TOP - VP.y) / (H - VP.y)
  return { x1: VP.x + (bx - VP.x) * t, y1: FIELD_TOP, x2: bx, y2: H }
})

/** Pousses le long des sillons, avec un délai de germination chacune. */
const SPROUTS = (() => {
  const rand = rng(77)
  const list: { x: number; y: number; s: number; d: number }[] = []
  FURROWS.forEach((f, i) => {
    if (i % 2) return
    for (let k = 0; k < 3; k++) {
      const t = 0.25 + rand() * 0.7
      const x = f.x1 + (f.x2 - f.x1) * t
      if (x < 40 || x > W - 40) continue
      list.push({ x, y: f.y1 + (f.y2 - f.y1) * t, s: 0.5 + t * 0.9, d: -(rand() * 9) })
    }
  })
  return list
})()

/** Graines qui tombent de la main (positions en % de la largeur de la main). */
const SEEDS = Array.from({ length: 16 }, (_, i) => {
  const rand = rng(300 + i)
  return {
    dx: `${8 + rand() * 22}vw`,
    dy: `${44 + rand() * 18}svh`,
    ox: `${-1.5 + rand() * 3}%`,
    rot: `${Math.round(rand() * 540)}deg`,
    dur: `${3.2 + rand() * 2.6}s`,
    delay: `${-(rand() * 6).toFixed(2)}s`,
    size: 0.55 + rand() * 0.5,
  }
})

function Sprout({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`}>
      <g className="sprout" style={{ animationDelay: `${d.toFixed(2)}s` }}>
        <path d="M0 0 C0 -8 -1 -16 0 -24" className="sprout-stem" />
        <path d="M0 -16 C-10 -22 -16 -18 -18 -12 C-10 -10 -4 -12 0 -16 Z" className="sprout-leaf" />
        <path d="M0 -21 C9 -29 16 -26 18 -20 C10 -17 4 -18 0 -21 Z" className="sprout-leaf" />
      </g>
    </g>
  )
}

const svgProps = { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true } as const

export function SowerScene({ videoUrl }: { videoUrl?: string }) {
  // pas de vidéo pour les visiteurs en mode « économie de données »
  const [saveData, setSaveData] = useState(false)
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (c?.saveData) setSaveData(true)
  }, [])

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-cam">
        {/* Ciel vert et soleil levant */}
        <svg {...svgProps} className="scene-layer">
          <defs>
            <radialGradient id="sw-sun" cx={VP.x} cy={HORIZON - 10} r="560" gradientUnits="userSpaceOnUse">
              <stop offset="0" className="sw-stop-sun-core" />
              <stop offset="0.1" className="sw-stop-sun" stopOpacity="0.75" />
              <stop offset="0.45" className="sw-stop-sun" stopOpacity="0.16" />
              <stop offset="1" className="sw-stop-sun" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#sw-sun)" className="sw-sun-glow" />
          <circle cx={VP.x} cy={HORIZON - 8} r="40" className="sw-sun-disc" />
        </svg>

        {/* Rayons qui tournent lentement */}
        <svg {...svgProps} className="scene-layer scene-rays">
          <defs><filter id="sw-ray-blur"><feGaussianBlur stdDeviation="9" /></filter></defs>
          <g filter="url(#sw-ray-blur)" className="sw-rays">
            {[-70, -48, -28, -10, 8, 26, 46, 68].map((deg) => (
              <path key={deg} d={`M${VP.x} ${HORIZON} L${VP.x - 30} ${HORIZON - 900} L${VP.x + 30} ${HORIZON - 900} Z`} transform={`rotate(${deg} ${VP.x} ${HORIZON})`} />
            ))}
          </g>
        </svg>

        {/* Horizon : collines, baobab, acacias, école, château d'eau */}
        <svg {...svgProps} className="scene-layer scene-far">
          <defs><filter id="sw-haze"><feGaussianBlur stdDeviation="1.2" /></filter></defs>
          <g filter="url(#sw-haze)">
            <path d={`M0 ${HORIZON - 30} C200 ${HORIZON - 64} 360 ${HORIZON - 46} 520 ${HORIZON - 36} C700 ${HORIZON - 24} 820 ${HORIZON - 70} 980 ${HORIZON - 52} C1160 ${HORIZON - 32} 1300 ${HORIZON - 58} 1440 ${HORIZON - 42} C1530 ${HORIZON - 34} 1580 ${HORIZON - 38} 1600 ${HORIZON - 36} V${H} H0 Z`} className="sw-hill-far" />
            <g className="sw-silhouette-far">
              <Acacia x={600} y={HORIZON - 26} s={0.28} seed={11} />
              <Acacia x={1480} y={HORIZON - 30} s={0.32} seed={12} />
              <Acacia x={330} y={HORIZON - 30} s={0.22} seed={13} />
            </g>
          </g>
        </svg>
        <svg {...svgProps} className="scene-layer scene-mid">
          <g className="sw-silhouette">
            <Baobab x={170} y={HORIZON + 10} s={0.55} seed={7} />
            <School x={1290} y={HORIZON + 2} s={0.46} />
            <WaterTower x={1400} y={HORIZON + 4} s={0.5} />
            <Acacia x={860} y={HORIZON + 8} s={0.55} seed={31} />
            <Acacia x={1560} y={HORIZON + 12} s={0.62} seed={32} />
            {[[470, 14, 0.5], [700, 18, 0.6], [1010, 12, 0.45], [1190, 16, 0.55]].map(([sx, dy, ss], i) => (
              <Shrub key={sx} x={sx} y={HORIZON + dy} s={ss} seed={40 + i} />
            ))}
          </g>
        </svg>

        {/* Champ de latérite labouré, avec les pousses qui germent */}
        <svg {...svgProps} className="scene-layer scene-near">
          <defs>
            <linearGradient id="sw-earth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="sw-stop-earth-horizon" />
              <stop offset="0.35" className="sw-stop-earth-far" />
              <stop offset="1" className="sw-stop-earth-near" />
            </linearGradient>
            <clipPath id="sw-field"><rect x="0" y={FIELD_TOP} width={W} height={H - FIELD_TOP} /></clipPath>
          </defs>
          <rect x="0" y={FIELD_TOP} width={W} height={H - FIELD_TOP} fill="url(#sw-earth)" />
          <g clipPath="url(#sw-field)" className="sw-furrows">
            {FURROWS.map((f) => (
              <line key={f.x2} x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} />
            ))}
          </g>
          <g className="sw-sprouts">
            {SPROUTS.map((p, i) => <Sprout key={i} {...p} />)}
          </g>
        </svg>
      </div>

      {/* La main du logo qui sème */}
      <div className="sower">
        <div className="sower-art">
          <div className="sower-hand" />
          <div className="sower-seeds" />
        </div>
        {SEEDS.map((s, i) => (
          <span
            key={i}
            className="sower-seed"
            style={{ ['--dx' as string]: s.dx, ['--dy' as string]: s.dy, ['--ox' as string]: s.ox, ['--rot' as string]: s.rot, ['--sz' as string]: s.size, animationDuration: s.dur, animationDelay: s.delay } as CSSProperties}
          />
        ))}
      </div>

      {videoUrl && !saveData && <video className="scene-video" src={videoUrl} autoPlay muted loop playsInline preload="metadata" />}

      <div className="scene-grain" style={{ backgroundImage: GRAIN_URL }} />
      <div className="scene-veil" />
    </div>
  )
}
