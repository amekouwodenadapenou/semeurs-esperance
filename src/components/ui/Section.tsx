import type { ReactNode } from 'react'

export function SectionHeader({ eyebrow, title, text, id, center }: {
  eyebrow?: string; title: string; text?: ReactNode; id?: string; center?: boolean
}) {
  return (
    <div data-reveal="up" className={center ? 'text-center' : ''}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {/* titre sur une seule ligne dès que la largeur le permet (ordinateur) */}
      <h2 id={id} className="mt-3 text-4xl sm:text-5xl lg:text-[clamp(2.5rem,3.6vw,3rem)]">{title}</h2>
      {text && <p className={`mt-5 max-w-3xl text-lg text-fg-muted ${center ? 'mx-auto' : ''}`}>{text}</p>}
    </div>
  )
}

/** En-tête de page intérieure : grand titre, chapeau et visuel facultatif. */
export function PageHero({ eyebrow, title, lead, aside }: { eyebrow: string; title: string; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-line/70">
      <div className={`container-page grid items-center gap-10 py-10 sm:py-14 ${aside ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}>
        <div data-reveal="up">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-[2.75rem] font-medium sm:text-6xl">{title}</h1>
          {lead && <p className="mt-6 max-w-2xl text-lg text-fg-muted sm:text-xl">{lead}</p>}
        </div>
        {aside && <div data-reveal="mask" className="mx-auto w-full max-w-md rounded-[var(--radius-card)]">{aside}</div>}
      </div>
    </section>
  )
}
