/**
 * Animation signature « Une graine d'espérance » : une graine tombe dans la
 * terre, germe, une jeune pousse se déploie et une lumière l'éclaire.
 * SVG + CSS seulement (≈ 4 s, une seule fois, quand elle entre dans l'écran).
 * Sans animation (préférence du visiteur), la plante s'affiche déjà poussée.
 */
const RAYS = [-60, -35, -12, 12, 35, 60]

export function SeedSignature({ className = '', label }: { className?: string; label?: string }) {
  return (
    <div data-reveal="seed" className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 240 240" className="seed-sig h-full w-full">
        <defs>
          <radialGradient id="seedGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-flame-300)" stopOpacity="0.75" />
            <stop offset="55%" stopColor="var(--color-flame-300)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--color-flame-300)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* fond doux */}
        <circle cx="120" cy="120" r="112" fill="var(--color-forest-50)" />
        {/* lumière naturelle */}
        <circle className="s-glow" cx="120" cy="92" r="70" fill="url(#seedGlow)" />
        <g stroke="var(--color-flame-500)" strokeWidth="3" strokeLinecap="round">
          {RAYS.map((a, i) => {
            const r = (a - 90) * (Math.PI / 180)
            const x1 = 120 + 52 * Math.cos(r), y1 = 92 + 52 * Math.sin(r)
            const x2 = 120 + 66 * Math.cos(r), y2 = 92 + 66 * Math.sin(r)
            return <line key={a} className="s-ray" style={{ ['--i' as string]: i }} x1={x1.toFixed(1)} y1={y1.toFixed(1)} x2={x2.toFixed(1)} y2={y2.toFixed(1)} />
          })}
        </g>
        {/* la terre */}
        <path className="s-soil" d="M28 200 C 60 186 92 184 120 186 C 150 188 182 186 212 200 C 200 214 40 214 28 200 Z" fill="var(--color-forest-900)" />
        {/* la graine */}
        <ellipse className="s-seed" cx="120" cy="190" rx="7" ry="10" fill="var(--color-flame-500)" />
        {/* la tige */}
        <path className="s-stem" pathLength={1} d="M120 190 C 119 168 123 146 120 118" fill="none" stroke="var(--color-forest-700)" strokeWidth="5" strokeLinecap="round" />
        {/* les deux feuilles */}
        <path className="s-leaf s-leaf-l" d="M120 124 C 104 124 86 114 80 96 C 98 94 114 102 120 124 Z" fill="var(--color-forest-500)" />
        <path className="s-leaf s-leaf-r" d="M120 116 C 130 100 148 90 166 92 C 160 110 142 118 120 116 Z" fill="var(--color-forest-700)" />
      </svg>
    </div>
  )
}
