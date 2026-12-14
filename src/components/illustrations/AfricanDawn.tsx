/**
 * Scène d'arrière-plan du visuel d'accueil : une savane togolaise au soleil
 * couchant, avec un baobab, des acacias, une école et un château d'eau.
 * Inspirée des vidéos d'ambiance « golden hour » : la caméra avance lentement,
 * les plans bougent à des vitesses différentes (profondeur), la poussière
 * danse dans la lumière, quelques oiseaux traversent le ciel.
 *
 * Chaque plan est un élément séparé, animé uniquement par `transform` :
 * le navigateur le dessine une seule fois puis le déplace, ce qui reste léger
 * sur mobile. Toutes les couleurs viennent des tokens (--color-scene-*).
 */
import { useEffect, useState, type CSSProperties } from 'react'

const W = 1600
const H = 900
const SUN = { x: 1060, y: 612 }
const HORIZON = 640

/** Générateur pseudo-aléatoire déterministe : même dessin côté serveur et navigateur. */
function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
const f1 = (n: number) => Math.round(n * 10) / 10

/** Branches ramifiées, regroupées par épaisseur (un chemin par épaisseur). */
function branches(seed: number, roots: { x: number; y: number; a: number; len: number; w: number }[], depth: number, spread: number) {
  const rand = rng(seed)
  const byWidth = new Map<number, string[]>()
  const tips: { x: number; y: number }[] = []
  const grow = (x: number, y: number, a: number, len: number, w: number, d: number) => {
    const bend = (rand() - 0.5) * 0.5
    const mx = x + Math.cos(a + bend) * len * 0.5
    const my = y + Math.sin(a + bend) * len * 0.5
    const ex = x + Math.cos(a) * len
    const ey = y + Math.sin(a) * len
    const key = Math.max(1, Math.round(w))
    if (!byWidth.has(key)) byWidth.set(key, [])
    byWidth.get(key)!.push(`M${f1(x)} ${f1(y)}Q${f1(mx)} ${f1(my)} ${f1(ex)} ${f1(ey)}`)
    if (d <= 0) { tips.push({ x: ex, y: ey }); return }
    const n = 2 + (rand() > 0.6 ? 1 : 0)
    for (let i = 0; i < n; i++) {
      const na = a + (i - (n - 1) / 2) * spread + (rand() - 0.5) * 0.35
      grow(ex, ey, na, len * (0.62 + rand() * 0.18), w * 0.62, d - 1)
    }
  }
  roots.forEach((r) => grow(r.x, r.y, r.a, r.len, r.w, depth))
  return { paths: [...byWidth.entries()].map(([w, d]) => ({ w, d: d.join('') })), tips }
}

/** Feuillage : amas de petites taches irrégulières. */
function foliage(seed: number, cx: number, cy: number, w: number, h: number, n: number, flatTop = true) {
  const rand = rng(seed)
  let d = ''
  for (let i = 0; i < n; i++) {
    const u = rand() * 2 - 1
    const x = cx + u * w * 0.5
    const edge = 1 - Math.abs(u) * 0.55
    const y = flatTop ? cy + rand() * h * edge : cy + (rand() - 0.5) * h * edge
    const rx = 5 + rand() * 14
    const ry = rx * (0.45 + rand() * 0.25)
    d += `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx * 2)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx * 2)} 0`
  }
  return d
}

/** Acacia en parasol, typique de la savane : tronc fourchu, couronne plate. */
function Acacia({ x, y, s = 1, seed = 1 }: { x: number; y: number; s?: number; seed?: number }) {
  const tree = branches(seed, [
    { x: -2, y: -60, a: -Math.PI / 2 - 0.75, len: 40, w: 5 },
    { x: 0, y: -66, a: -Math.PI / 2 + 0.7, len: 40, w: 5 },
    { x: -1, y: -64, a: -Math.PI / 2 - 0.1, len: 30, w: 4 },
  ], 1, 0.55)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-5 0 C-3 -22 -3 -44 -1 -66 L3 -66 C3 -44 4 -22 6 0 Z" />
      {tree.paths.map((p) => <path key={p.w} d={p.d} className="scene-stroke" strokeWidth={p.w} fill="none" strokeLinecap="round" />)}
      <path d={foliage(seed + 7, 0, -128, 200, 20, 60)} />
    </g>
  )
}

/** Baobab en saison sèche : tronc massif, couronne de branches nues. */
function Baobab({ x, y, s = 1, seed = 3 }: { x: number; y: number; s?: number; seed?: number }) {
  const roots = [-2.75, -2.4, -2.05, -1.75, -1.4, -1.08, -0.75, -0.42].map((a, i) => ({
    x: -30 + i * 8.5, y: -228, a, len: 52 + ((i * 37) % 26), w: 17,
  }))
  const crown = branches(seed, roots, 2, 0.5)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-78 0 C-70 -20 -60 -50 -56 -100 C-52 -160 -44 -200 -36 -232 L36 -232 C44 -200 52 -160 56 -100 C60 -50 70 -20 80 0 Z" />
      {crown.paths.map((p) => <path key={p.w} d={p.d} className="scene-stroke" strokeWidth={p.w} fill="none" strokeLinecap="round" />)}
    </g>
  )
}

/** Buisson bas. */
function Shrub({ x, y, s = 1, seed = 5 }: { x: number; y: number; s?: number; seed?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s} ${s * 1.25})`} d={foliage(seed, 0, -9, 70, 14, 24, false)} />
}

/** École : toit de tôle, fenêtres éclairées. */
function School({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-120 0 V-44 H120 V0 Z" />
      <path d="M-132 -42 L-110 -66 H112 L134 -42 Z" />
      {[-90, -50, -10, 30, 70].map((wx) => (
        <rect key={wx} x={wx} y={-34} width="18" height="14" rx="1.5" className="scene-window" />
      ))}
    </g>
  )
}

/** Château d'eau d'un forage. */
function WaterTower({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18 0 L-10 -78 M18 0 L10 -78 M-15 -30 L13 -52 M15 -30 L-13 -52" className="scene-stroke" strokeWidth="3.5" fill="none" />
      <path d="M-26 -78 H26 V-112 C26 -120 -26 -120 -26 -112 Z" />
      <path d="M-30 -78 H30 V-74 H-30 Z" />
    </g>
  )
}

/** Herbes sèches du premier plan, sur toute la largeur. */
function grassBlades(seed: number, count: number, base: number, maxH: number) {
  const rand = rng(seed)
  const byWidth = new Map<number, string[]>()
  for (let i = 0; i < count; i++) {
    const x = rand() * W
    const dense = x < 520 || x > 1180 ? 1 : 0.45 // plus d'herbes sur les côtés, le centre reste dégagé
    if (rand() > dense) continue
    const h = maxH * (0.25 + rand() * 0.75) * dense
    const lean = (rand() - 0.5) * h * 0.6
    const w = rand() > 0.7 ? 3 : 2
    if (!byWidth.has(w)) byWidth.set(w, [])
    byWidth.get(w)!.push(`M${f1(x)} ${base}Q${f1(x + lean * 0.3)} ${f1(base - h * 0.6)} ${f1(x + lean)} ${f1(base - h)}`)
  }
  return [...byWidth.entries()].map(([w, d]) => ({ w, d: d.join('') }))
}

/** Grain photographique (bruit), réutilisé en fond par CSS. */
export const GRAIN_URL =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

const MOTES = Array.from({ length: 22 }, (_, i) => {
  // positions pseudo-aléatoires mais stables (pas de Math.random : rendu serveur identique)
  const a = (i * 137.5) % 360
  const r = 6 + ((i * 53) % 34)
  return {
    left: `${Math.min(96, Math.max(30, 66 + Math.cos((a * Math.PI) / 180) * r))}%`,
    top: `${Math.min(92, Math.max(20, 62 + Math.sin((a * Math.PI) / 180) * r * 0.9))}%`,
    size: 2 + (i % 4),
    dur: 9 + (i % 7) * 1.7,
    delay: -((i * 1.3) % 12),
  }
})

const svgProps = { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true } as const

export function AfricanDawn({ videoUrl }: { videoUrl?: string }) {
  // pas de vidéo pour les visiteurs en mode « économie de données »
  const [saveData, setSaveData] = useState(false)
  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (c?.saveData) setSaveData(true)
  }, [])
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-cam">
        {/* Ciel, soleil et nuages */}
        <svg {...svgProps} className="scene-layer">
          <defs>
            <linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="sc-stop-night" />
              <stop offset="0.38" className="sc-stop-dusk" />
              <stop offset="0.6" className="sc-stop-ember" />
              <stop offset="0.72" className="sc-stop-sun" />
              <stop offset="0.8" className="sc-stop-glow" />
            </linearGradient>
            <radialGradient id="sc-sun" cx={SUN.x} cy={SUN.y} r="620" gradientUnits="userSpaceOnUse">
              <stop offset="0" className="sc-stop-glow" />
              <stop offset="0.12" className="sc-stop-sun" stopOpacity="0.85" />
              <stop offset="0.45" className="sc-stop-ember" stopOpacity="0.35" />
              <stop offset="1" className="sc-stop-ember" stopOpacity="0" />
            </radialGradient>
            <filter id="sc-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
          </defs>
          <rect width={W} height={H} fill="url(#sc-sky)" />
          <rect width={W} height={H} fill="url(#sc-sun)" />
          <g filter="url(#sc-soft)" className="scene-clouds">
            <ellipse cx="380" cy="300" rx="320" ry="16" className="sc-cloud-lit" />
            <ellipse cx="620" cy="390" rx="260" ry="12" className="sc-cloud-dark" />
            <ellipse cx="1320" cy="250" rx="360" ry="18" className="sc-cloud-dark" />
            <ellipse cx="1180" cy="470" rx="300" ry="10" className="sc-cloud-lit" />
            <ellipse cx="240" cy="520" rx="240" ry="9" className="sc-cloud-lit" />
          </g>
          <circle cx={SUN.x} cy={SUN.y} r="44" className="sc-sun-disc" />
        </svg>

        {/* Rayons de lumière qui tournent très lentement */}
        <svg {...svgProps} className="scene-layer scene-rays">
          <defs><filter id="sc-ray-blur"><feGaussianBlur stdDeviation="10" /></filter></defs>
          <g filter="url(#sc-ray-blur)" className="sc-rays">
            {[-62, -40, -22, -6, 12, 30, 52, 74].map((deg) => (
              <path key={deg} d={`M${SUN.x} ${SUN.y} L${SUN.x - 34} ${SUN.y - 900} L${SUN.x + 34} ${SUN.y - 900} Z`} transform={`rotate(${deg} ${SUN.x} ${SUN.y})`} />
            ))}
          </g>
        </svg>

        {/* Collines lointaines, voilées par la brume */}
        <svg {...svgProps} className="scene-layer scene-far">
          <defs><filter id="sc-haze"><feGaussianBlur stdDeviation="1.6" /></filter></defs>
          <g filter="url(#sc-haze)">
            <path d={`M0 ${HORIZON - 34} C180 ${HORIZON - 70} 320 ${HORIZON - 52} 470 ${HORIZON - 40} C640 ${HORIZON - 26} 760 ${HORIZON - 78} 930 ${HORIZON - 58} C1120 ${HORIZON - 36} 1260 ${HORIZON - 60} 1400 ${HORIZON - 44} C1500 ${HORIZON - 34} 1560 ${HORIZON - 40} 1600 ${HORIZON - 38} V${H} H0 Z`} className="sc-hill-far" />
            <path d={`M0 ${HORIZON - 10} C220 ${HORIZON - 30} 420 ${HORIZON - 4} 640 ${HORIZON - 18} C860 ${HORIZON - 32} 1080 ${HORIZON - 8} 1300 ${HORIZON - 20} C1450 ${HORIZON - 28} 1540 ${HORIZON - 16} 1600 ${HORIZON - 14} V${H} H0 Z`} className="sc-hill-near" />
            <g className="sc-silhouette-far">
              <Acacia x={560} y={HORIZON - 14} s={0.3} seed={11} />
              <Acacia x={1440} y={HORIZON - 18} s={0.34} seed={12} />
              <Acacia x={300} y={HORIZON - 22} s={0.24} seed={13} />
              <Acacia x={760} y={HORIZON - 16} s={0.2} seed={14} />
              {[120, 420, 680, 980, 1240, 1520].map((sx, i) => <Shrub key={sx} x={sx} y={HORIZON - 12} s={0.35} seed={20 + i} />)}
            </g>
          </g>
        </svg>

        {/* Plan moyen : la piste, l'école, le château d'eau, les arbres */}
        <svg {...svgProps} className="scene-layer scene-mid">
          <defs>
            <linearGradient id="sc-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="sc-stop-earth-lit" />
              <stop offset="0.35" className="sc-stop-earth" />
              <stop offset="1" className="sc-stop-earth-deep" />
            </linearGradient>
            <radialGradient id="sc-ground-glow">
              <stop offset="0" className="sc-stop-sun" stopOpacity="0.45" />
              <stop offset="1" className="sc-stop-sun" stopOpacity="0" />
            </radialGradient>
            <filter id="sc-mid-soft"><feGaussianBlur stdDeviation="0.6" /></filter>
            <linearGradient id="sc-road" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="sc-stop-sun" stopOpacity="0.75" />
              <stop offset="1" className="sc-stop-ember" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <path d={`M0 ${HORIZON - 2} C300 ${HORIZON - 12} 700 ${HORIZON + 4} 1000 ${HORIZON - 4} C1250 ${HORIZON - 10} 1450 ${HORIZON} 1600 ${HORIZON - 4} V${H} H0 Z`} fill="url(#sc-ground)" />
          {/* piste de latérite qui mène à l'école */}
          <path d={`M1118 ${HORIZON + 2} C1108 ${HORIZON + 60} 1040 ${HORIZON + 150} 930 ${H} H1090 C1130 ${HORIZON + 150} 1136 ${HORIZON + 60} 1128 ${HORIZON + 2} Z`} fill="url(#sc-road)" />
          <ellipse cx={SUN.x} cy={HORIZON + 10} rx="520" ry="60" fill="url(#sc-ground-glow)" />
          <g className="sc-silhouette" filter="url(#sc-mid-soft)">
            <School x={1270} y={HORIZON + 4} s={0.5} />
            <WaterTower x={1385} y={HORIZON + 6} s={0.55} />
            <Acacia x={880} y={HORIZON + 12} s={0.62} seed={31} />
            <Acacia x={1555} y={HORIZON + 18} s={0.8} seed={32} />
            <Acacia x={470} y={HORIZON + 16} s={0.42} seed={33} />
            {[[620, 22, 0.6], [760, 30, 0.8], [1000, 18, 0.5], [1200, 24, 0.7], [1470, 34, 0.9], [330, 40, 0.9]].map(([sx, dy, ss], i) => (
              <Shrub key={sx} x={sx} y={HORIZON + dy} s={ss} seed={40 + i} />
            ))}
          </g>
        </svg>

        {/* Premier plan : le grand baobab et les herbes, légèrement flous */}
        <svg {...svgProps} className="scene-layer scene-near">
          <defs><filter id="sc-dof"><feGaussianBlur stdDeviation="1.2" /></filter></defs>
          <g className="sc-silhouette-near" filter="url(#sc-dof)">
            <Baobab x={230} y={H - 50} s={1.3} seed={7} />
            <path d={`M0 ${H - 70} C200 ${H - 96} 420 ${H - 60} 640 ${H - 78} C900 ${H - 100} 1200 ${H - 62} 1600 ${H - 84} V${H} H0 Z`} />
          </g>
          <g className="sc-silhouette-near scene-grass">
            {grassBlades(91, 340, H - 60, 120).map((p) => <path key={p.w} d={p.d} className="scene-stroke" strokeWidth={p.w} fill="none" strokeLinecap="round" />)}
          </g>
        </svg>
      </div>

      {/* Oiseaux qui traversent le ciel */}
      <div className="scene-birds">
        {[{ t: '18%', d: 0, s: 1 }, { t: '22%', d: -0.6, s: 0.8 }, { t: '16%', d: -1.1, s: 0.7 }, { t: '25%', d: -1.7, s: 0.9 }, { t: '20%', d: -2.3, s: 0.6 }].map((b, i) => (
          <span key={i} className="scene-bird" style={{ top: b.t, ['--bd' as string]: `${b.d}s`, ['--bs' as string]: b.s, ['--bx' as string]: `${i * 26}px` } as CSSProperties}>
            <svg viewBox="0 0 24 10"><path d="M1 7 C5 2 9 2 12 7 C15 2 19 2 23 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </span>
        ))}
      </div>

      {/* Poussière dorée dans la lumière */}
      <div className="scene-motes">
        {MOTES.map((m, i) => (
          <span key={i} style={{ left: m.left, top: m.top, width: m.size, height: m.size, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }} />
        ))}
      </div>

      {/* Vraie vidéo facultative (administration) : par-dessus l'animation, jamais en mode « moins d'animations » */}
      {videoUrl && !saveData && <video className="scene-video" src={videoUrl} autoPlay muted loop playsInline preload="metadata" />}

      <div className="scene-grain" style={{ backgroundImage: GRAIN_URL }} />
      <div className="scene-veil" />
    </div>
  )
}
