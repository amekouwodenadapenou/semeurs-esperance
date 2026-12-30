/**
 * Animation signature « Une graine d'espérance » : une vraie photo de jeune pousse
 * dans la terre (Adobe Stock sous licence, retouchée avec Adobe Photoshop).
 * À l'entrée dans l'écran, elle émerge de la terre ; puis la lumière du matin
 * respire doucement, l'image avance lentement et quelques grains de lumière montent.
 * CSS seulement (transform, opacity, clip-path). Image fixe si le visiteur
 * préfère réduire les animations.
 */
const MOTES = [
  { x: '30%', d: '0s', t: '7s', s: 5 },
  { x: '62%', d: '2.4s', t: '8.5s', s: 4 },
  { x: '48%', d: '4.6s', t: '7.5s', s: 6 },
]

export function SeedSignature({ className = '', label }: { className?: string; label?: string }) {
  return (
    <div data-reveal="seed" className={`seed-photo ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <div className="seed-photo-in">
        <img src="/photos/pousse-640.webp" srcSet="/photos/pousse-360.webp 360w, /photos/pousse-640.webp 640w"
          sizes="(min-width: 640px) 13rem, 10rem" width={640} height={640} alt="" loading="lazy" decoding="async" />
        <span className="seed-light" />
        {MOTES.map((m, i) => (
          <span key={i} className="seed-mote" style={{ left: m.x, width: m.s, height: m.s, animationDelay: m.d, animationDuration: m.t }} />
        ))}
      </div>
    </div>
  )
}
