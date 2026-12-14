/**
 * Éléments de paysage (silhouettes) pour la scène du visuel d'accueil.
 * Ancienne description : scène d'arrière-plan du visuel d'accueil : une savane togolaise au soleil
 * couchant, avec un baobab, des acacias, une école et un château d'eau.
 * Inspirée des vidéos d'ambiance « golden hour » : la caméra avance lentement,
 * les plans bougent à des vitesses différentes (profondeur), la poussière
 * danse dans la lumière, quelques oiseaux traversent le ciel.
 *
 * Chaque plan est un élément séparé, animé uniquement par `transform` :
 * le navigateur le dessine une seule fois puis le déplace, ce qui reste léger
 * sur mobile. Toutes les couleurs viennent des tokens (--color-scene-*).
 */

export const W = 1600
export const H = 900

/** Générateur pseudo-aléatoire déterministe : même dessin côté serveur et navigateur. */
export function rng(seed: number) {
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
export function branches(seed: number, roots: { x: number; y: number; a: number; len: number; w: number }[], depth: number, spread: number) {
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
export function foliage(seed: number, cx: number, cy: number, w: number, h: number, n: number, flatTop = true) {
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
export function Acacia({ x, y, s = 1, seed = 1 }: { x: number; y: number; s?: number; seed?: number }) {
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
export function Baobab({ x, y, s = 1, seed = 3 }: { x: number; y: number; s?: number; seed?: number }) {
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
export function Shrub({ x, y, s = 1, seed = 5 }: { x: number; y: number; s?: number; seed?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s} ${s * 1.25})`} d={foliage(seed, 0, -9, 70, 14, 24, false)} />
}

/** École : toit de tôle, fenêtres éclairées. */
export function School({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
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
export function WaterTower({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-18 0 L-10 -78 M18 0 L10 -78 M-15 -30 L13 -52 M15 -30 L-13 -52" className="scene-stroke" strokeWidth="3.5" fill="none" />
      <path d="M-26 -78 H26 V-112 C26 -120 -26 -120 -26 -112 Z" />
      <path d="M-30 -78 H30 V-74 H-30 Z" />
    </g>
  )
}

/** Herbes sèches du premier plan, sur toute la largeur. */
export function grassBlades(seed: number, count: number, base: number, maxH: number) {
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

