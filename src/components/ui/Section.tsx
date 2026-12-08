import type { ReactNode } from 'react'

export function SectionHeader({ eyebrow, title, text, id, center }: {
  eyebrow?: string; title: string; text?: ReactNode; id?: string; center?: boolean
}) {
  return (
    <div className={`max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id} className="mt-3 text-4xl sm:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-lg text-fg-muted">{text}</p>}
    </div>
  )
}

/** En-tête de page intérieure : grand titre, chapeau et visuel facultatif. */
export function PageHero({ eyebrow, title, lead, aside }: { eyebrow: string; title: string; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-line/70">
      <div className={`container-page grid items-center gap-10 py-14 sm:py-20 ${aside ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}>
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-[2.5rem] font-semibold sm:text-6xl">{title}</h1>
          {lead && <p className="mt-6 max-w-2xl text-lg text-fg-muted sm:text-xl">{lead}</p>}
        </div>
        {aside && <div className="mx-auto w-full max-w-md">{aside}</div>}
      </div>
    </section>
  )
}
