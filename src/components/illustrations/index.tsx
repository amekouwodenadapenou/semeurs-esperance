/**
 * Illustrations vectorielles aux couleurs du site (aucune photo, aucune personne
 * identifiable). Légères : du SVG inline, sans requête réseau.
 * Les couleurs proviennent des tokens CSS (var(--color-…)).
 */
import type { SVGProps } from 'react'

const c = {
  ink: 'var(--color-ink)',
  cream: 'var(--color-cream)',
  paper: 'var(--color-paper)',
  white: 'var(--color-surface)',
  forest: 'var(--color-forest-500)',
  forestDark: 'var(--color-forest-700)',
  forestLight: 'var(--color-forest-100)',
  flame: 'var(--color-flame-500)',
  flameLight: 'var(--color-flame-100)',
  gold: 'var(--color-flame-500)',
  goldLight: 'var(--color-flame-300)',
  seed: 'var(--color-flame-500)',
  aqua: 'var(--color-forest-500)',
  aquaDark: 'var(--color-forest-700)',
  aquaLight: 'var(--color-forest-100)',
  aquaMid: 'var(--color-forest-300)',
}

/** Arrondi : évite les écarts d'hydratation serveur/client sur les flottants. */
export const rnd = (n: number) => Math.round(n * 100) / 100

type P = SVGProps<SVGSVGElement> & { title?: string }

function Svg({ title, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} {...rest}>
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  )
}

function Rays({ cx, cy, r1, r2, n = 13, from = 180, to = 360, stroke = c.gold, width = 3 }: {
  cx: number; cy: number; r1: number; r2: number; n?: number; from?: number; to?: number; stroke?: string; width?: number
}) {
  const lines = []
  for (let i = 0; i < n; i++) {
    const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180
    lines.push(
      <line key={i} x1={rnd(cx + r1 * Math.cos(a))} y1={rnd(cy + r1 * Math.sin(a))} x2={rnd(cx + r2 * Math.cos(a))} y2={rnd(cy + r2 * Math.sin(a))}
        stroke={stroke} strokeWidth={width} strokeLinecap="round" />,
    )
  }
  return <g>{lines}</g>
}

function Sprout({ x, y, s = 1, color = c.forest }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 V-26" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M0 -16 C-4 -30 -20 -32 -24 -26 C-20 -18 -8 -14 0 -16Z" fill={color} />
      <path d="M0 -22 C4 -36 20 -38 24 -32 C20 -24 8 -20 0 -22Z" fill={color} />
    </g>
  )
}

function Seed({ x, y, r = 0, color = c.seed }: { x: number; y: number; r?: number; color?: string }) {
  return <ellipse cx={x} cy={y} rx="7" ry="4.5" transform={`rotate(${r} ${x} ${y})`} fill={color} />
}

/** Médaillon seul (symbole adinkra + devise), pour les petits écrans. */
export function MottoMedallion({ motto = [], ...props }: P & { motto?: string[] }) {
  return (
    <Svg viewBox="-124 -124 248 248" {...props}>
      <Medallion cx={0} cy={0} motto={motto} />
    </Svg>
  )
}

/* ------------------------------------------------------------------------ */
/* Visuel principal de la page d'accueil                                     */
/* ------------------------------------------------------------------------ */
/**
 * Symbole adinkra Nkonsonkonson (« les maillons de la chaîne ») : unité et
 * liens humains, en écho à « Vivre ensemble ». Trois maillons entrelacés.
 */
function Nkonsonkonson({ x, y, s = 1, color = c.ink }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round">
      <rect x="-46" y="-11" width="36" height="22" rx="11" />
      <rect x="-18" y="-11" width="36" height="22" rx="11" />
      <rect x="10" y="-11" width="36" height="22" rx="11" />
    </g>
  )
}

/**
 * Médaillon central : bordure inspirée du kente (tissage d'Afrique de l'Ouest),
 * symbole adinkra et devise de l'association.
 */
function Medallion({ cx, cy, motto }: { cx: number; cy: number; motto: string[] }) {
  const lines = motto.length ? motto : ['Foi', 'Action', 'Vivre ensemble']
  return (
    <g>
      {/* bordure tissée, motif en damier inspiré du kente */}
      <circle cx={cx} cy={cy} r="120" fill={c.gold} />
      <circle cx={cx} cy={cy} r="112" fill="none" stroke={c.forestDark} strokeWidth="13" strokeDasharray="13.2 13.2" />
      <circle cx={cx} cy={cy} r="120" fill="none" stroke={c.ink} strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r="104" fill="none" stroke={c.flame} strokeWidth="3" />
      {/* cœur du médaillon */}
      <circle cx={cx} cy={cy} r="102" fill={c.paper} />
      <Nkonsonkonson x={cx} y={cy - 50} s={0.82} color={c.forestDark} />
      {lines.map((word, i) => (
        <text key={word} x={cx} y={cy + 2 + i * 30} textAnchor="middle" fill={i === lines.length - 1 ? c.forestDark : c.ink}
          style={{ fontFamily: 'var(--font-display)', fontWeight: 650, fontSize: word.length > 8 ? 22 : 26 }}>
          {word}
        </text>
      ))}
    </g>
  )
}

/* ------------------------------------------------------------------------ */
/* Visuel principal de la page d'accueil                                     */
/* ------------------------------------------------------------------------ */
export function HeroIllustration({ motto = [], ...props }: P & { motto?: string[] }) {
  return (
    <Svg viewBox="0 0 560 520" {...props}>
      <defs>
        <clipPath id="hero-clip"><circle cx="290" cy="270" r="236" /></clipPath>
      </defs>
      {/* halo */}
      <circle cx="290" cy="270" r="236" fill={c.cream} />
      <g clipPath="url(#hero-clip)">
      {/* soleil levant derrière le médaillon */}
      <Rays cx={290} cy={226} r1={134} r2={196} n={17} from={155} to={385} width={3} />
      {/* collines */}
      <path d="M54 392 C140 342 230 354 300 378 C380 406 450 368 526 376 L526 506 L54 506Z" fill={c.forest} />
      <path d="M54 432 C150 402 250 418 330 434 C410 450 470 428 526 434 L526 506 L54 506Z" fill={c.forestDark} />
      {/* rivière */}
      <path d="M196 506 C224 482 300 468 330 456 C352 446 390 440 420 436 C392 444 362 452 350 464 C330 482 290 494 270 506Z" fill={c.aquaMid} />
      <path d="M232 502 C256 488 300 478 322 468" stroke={c.white} strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
      {/* école */}
      <g transform="translate(92 318) scale(0.8)">
        <rect x="0" y="40" width="112" height="70" rx="4" fill={c.white} />
        <path d="M-10 44 L56 0 L122 44Z" fill={c.flame} />
        <rect x="44" y="70" width="24" height="40" rx="3" fill={c.ink} />
        <rect x="12" y="58" width="22" height="18" rx="2" fill={c.aquaLight} />
        <rect x="78" y="58" width="22" height="18" rx="2" fill={c.aquaLight} />
        <circle cx="56" cy="26" r="8" fill={c.white} />
        <path d="M56 -2 V-26" stroke={c.ink} strokeWidth="3" />
        <path d="M56 -26 L78 -19 L56 -12Z" fill={c.gold} />
      </g>
      {/* forage / pompe */}
      <g transform="translate(414 318) scale(0.8)">
        <rect x="-6" y="70" width="52" height="16" rx="4" fill={c.ink} />
        <rect x="10" y="10" width="20" height="62" rx="4" fill={c.aqua} />
        <path d="M30 22 H52 V34" stroke={c.aqua} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M10 20 L-22 2" stroke={c.ink} strokeWidth="6" strokeLinecap="round" />
        <circle cx="20" cy="10" r="9" fill={c.aquaDark} />
        <path d="M52 44 C48 52 46 56 52 60 C58 56 56 52 52 44Z" fill={c.aquaMid} />
        <path d="M52 66 C49 72 48 74 52 77 C56 74 55 72 52 66Z" fill={c.aquaMid} />
      </g>
      {/* pousses */}
      <Sprout x={250} y={404} s={1} color={c.forestLight} />
      <Sprout x={340} y={410} s={0.85} color={c.forestLight} />
      <Sprout x={96} y={446} s={0.85} color={c.goldLight} />
      <Sprout x={474} y={446} s={0.9} color={c.goldLight} />
      </g>
      {/* médaillon central : symbole africain + devise */}
      <Medallion cx={290} cy={226} motto={motto} />
      <circle cx="290" cy="270" r="246" fill="none" stroke={c.goldLight} strokeWidth="2" strokeDasharray="2 10" />
      {/* graines qui tombent */}
      {[
        [124, 168, 20], [150, 120, -15], [432, 122, 35], [462, 172, -25], [104, 236, 10], [476, 240, 40],
      ].map(([x, y, r], i) => <Seed key={i} x={x} y={y} r={r} />)}
    </Svg>
  )
}

/* ------------------------------------------------------------------------ */
/* Illustrations de cartes                                                  */
/* ------------------------------------------------------------------------ */
export function EducationIllustration(props: P) {
  return (
    <Svg viewBox="0 0 320 200" {...props}>
      <rect width="320" height="200" fill={c.flameLight} />
      <Rays cx={160} cy={150} r1={74} r2={112} n={11} stroke={c.goldLight} width={2.5} />
      <circle cx="160" cy="150" r="64" fill={c.goldLight} />
      {/* livre ouvert */}
      <path d="M60 168 C100 150 140 152 160 166 C180 152 220 150 260 168 V188 H60Z" fill={c.ink} />
      <path d="M70 160 C104 144 140 146 158 160 V182 C140 168 104 166 70 178Z" fill={c.white} />
      <path d="M250 160 C216 144 180 146 162 160 V182 C180 168 216 166 250 178Z" fill={c.white} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <path d={`M84 ${164 + i * 5} C106 ${155 + i * 5} 128 ${156 + i * 5} 146 ${164 + i * 5}`} stroke={c.cream} strokeWidth="2" fill="none" />
          <path d={`M236 ${164 + i * 5} C214 ${155 + i * 5} 192 ${156 + i * 5} 174 ${164 + i * 5}`} stroke={c.cream} strokeWidth="2" fill="none" />
        </g>
      ))}
      {/* école sur le livre */}
      <g transform="translate(118 72)">
        <rect x="6" y="30" width="72" height="50" rx="3" fill={c.white} />
        <path d="M-2 34 L42 4 L86 34Z" fill={c.flame} />
        <rect x="32" y="52" width="20" height="28" rx="2" fill={c.forestDark} />
        <rect x="14" y="44" width="12" height="12" rx="2" fill={c.aquaLight} />
        <rect x="58" y="44" width="12" height="12" rx="2" fill={c.aquaLight} />
      </g>
      <Sprout x={256} y={150} s={1.1} />
      <Sprout x={66} y={150} s={0.9} />
      <g transform="translate(36 40) rotate(-18)">
        <rect width="56" height="9" rx="2" fill={c.gold} />
        <path d="M56 0 L68 4.5 L56 9Z" fill={c.flameLight} stroke={c.gold} strokeWidth="1.5" />
        <rect width="8" height="9" rx="2" fill={c.flame} />
      </g>
    </Svg>
  )
}

export function WaterIllustration(props: P) {
  return (
    <Svg viewBox="0 0 320 200" {...props}>
      <rect width="320" height="200" fill={c.aquaLight} />
      <circle cx="250" cy="52" r="26" fill={c.goldLight} />
      <path d="M0 150 C60 130 120 140 170 150 C220 160 270 140 320 146 V200 H0Z" fill={c.forest} />
      <path d="M0 176 C70 164 150 170 210 180 C250 186 290 178 320 176 V200 H0Z" fill={c.forestDark} />
      {/* pompe */}
      <g transform="translate(128 56)">
        <rect x="-14" y="96" width="76" height="16" rx="4" fill={c.ink} />
        <rect x="10" y="24" width="28" height="74" rx="6" fill={c.aqua} />
        <circle cx="24" cy="22" r="13" fill={c.aquaDark} />
        <path d="M38 40 H70 V56" stroke={c.aqua} strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M12 34 L-30 6" stroke={c.ink} strokeWidth="8" strokeLinecap="round" />
        <circle cx="-30" cy="6" r="6" fill={c.ink} />
      </g>
      {/* gouttes */}
      {[[198, 128, 1.2], [198, 156, 0.9], [222, 138, 0.7]].map(([x, y, s], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -14 C-6 -4 -9 2 -9 6 A9 9 0 0 0 9 6 C9 2 6 -4 0 -14Z" fill={c.white} stroke={c.aqua} strokeWidth="2" />
      ))}
      {/* seau */}
      <path d="M186 176 L190 196 H222 L226 176Z" fill={c.flame} />
      <Sprout x={60} y={150} s={1.1} color={c.forestLight} />
      <Sprout x={282} y={152} s={0.9} color={c.forestLight} />
      <path d="M36 70 C46 64 56 64 66 70 M60 92 C70 86 80 86 90 92" stroke={c.white} strokeWidth="3" strokeLinecap="round" fill="none" />
    </Svg>
  )
}

export function AdvocacyIllustration(props: P) {
  return (
    <Svg viewBox="0 0 320 200" {...props}>
      <rect width="320" height="200" fill={c.forestLight} />
      {/* bulles de parole */}
      <g>
        <rect x="170" y="34" width="112" height="58" rx="18" fill={c.white} />
        <path d="M196 92 L188 110 L214 92Z" fill={c.white} />
        <path d="M206 63 C206 55 216 52 220 60 C224 52 234 55 234 63 C234 72 220 80 220 80 C220 80 206 72 206 63Z" fill={c.flame} />
        <rect x="244" y="54" width="24" height="6" rx="3" fill={c.cream} />
        <rect x="244" y="66" width="16" height="6" rx="3" fill={c.cream} />
      </g>
      <g>
        <rect x="186" y="112" width="96" height="46" rx="16" fill={c.gold} />
        <path d="M262 158 L272 172 L250 158Z" fill={c.gold} />
        <rect x="202" y="126" width="64" height="6" rx="3" fill={c.white} />
        <rect x="202" y="138" width="40" height="6" rx="3" fill={c.white} />
      </g>
      {/* mégaphone */}
      <g transform="translate(40 76)">
        <path d="M30 22 L104 -10 V96 L30 64Z" fill={c.ink} />
        <rect x="6" y="20" width="30" height="46" rx="8" fill={c.forestDark} />
        <path d="M40 64 L52 104 H70 L62 70Z" fill={c.forestDark} />
        <ellipse cx="104" cy="43" rx="12" ry="53" fill={c.forest} />
      </g>
      <path d="M156 70 C164 76 164 96 156 104 M166 58 C180 70 180 106 166 118" stroke={c.flame} strokeWidth="4" strokeLinecap="round" fill="none" />
      <Seed x={40} y={40} r={20} />
      <Seed x={64} y={28} r={-20} />
      <Seed x={296} y={184} r={30} />
    </Svg>
  )
}

export function CommunityIllustration(props: P) {
  return (
    <Svg viewBox="0 0 320 200" {...props}>
      <rect width="320" height="200" fill={c.cream} />
      <Rays cx={160} cy={200} r1={90} r2={150} n={15} stroke={c.goldLight} width={3} />
      <circle cx="160" cy="200" r="80" fill={c.gold} />
      {/* cercle de maisons (vivre ensemble) */}
      {[
        [40, 128, c.flame], [94, 112, c.forest], [160, 104, c.aqua], [226, 112, c.forest], [280, 128, c.flame],
      ].map(([x, y, col], i) => (
        <g key={i} transform={`translate(${x as number} ${y as number})`}>
          <rect x="-20" y="10" width="40" height="34" rx="3" fill={c.white} />
          <path d="M-26 14 L0 -10 L26 14Z" fill={col as string} />
          <rect x="-6" y="24" width="12" height="20" rx="2" fill={c.ink} />
        </g>
      ))}
      <path d="M0 176 H320 V200 H0Z" fill={c.forestDark} />
      <path d="M140 40 C140 30 154 26 160 36 C166 26 180 30 180 40 C180 54 160 66 160 66 C160 66 140 54 140 40Z" fill={c.flame} />
    </Svg>
  )
}

export function HopeIllustration(props: P) {
  return (
    <Svg viewBox="0 0 320 200" {...props}>
      <rect width="320" height="200" fill={c.aquaLight} />
      <Rays cx={160} cy={150} r1={60} r2={120} n={15} stroke={c.gold} width={2.5} />
      <circle cx="160" cy="150" r="52" fill={c.goldLight} />
      <path d="M0 150 C80 136 240 136 320 150 V200 H0Z" fill={c.forest} />
      <Sprout x={160} y={152} s={2.2} color={c.forestDark} />
      {[[110, 170, 10], [130, 182, -20], [196, 176, 30], [214, 166, -10], [90, 186, 50]].map(([x, y, r], i) => (
        <Seed key={i} x={x} y={y} r={r} color={c.gold} />
      ))}
      {/* document / déclaration */}
      <g transform="translate(240 40) rotate(8)">
        <rect width="48" height="62" rx="4" fill={c.white} />
        <rect x="8" y="12" width="32" height="4" rx="2" fill={c.cream} />
        <rect x="8" y="22" width="26" height="4" rx="2" fill={c.cream} />
        <rect x="8" y="32" width="30" height="4" rx="2" fill={c.cream} />
        <circle cx="34" cy="48" r="7" fill={c.flame} />
      </g>
    </Svg>
  )
}

export const illustrations = {
  education: EducationIllustration,
  water: WaterIllustration,
  advocacy: AdvocacyIllustration,
  community: CommunityIllustration,
  hope: HopeIllustration,
}
export type IllustrationName = keyof typeof illustrations
