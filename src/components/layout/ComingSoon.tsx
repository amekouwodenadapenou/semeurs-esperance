import { useT } from '~/i18n'
import { SupportBand } from './SupportBand'

/** Gabarit temporaire des pages qui seront construites après validation. */
export function ComingSoon({ title }: { title: string }) {
  const t = useT()
  return (
    <>
      <section className="container-page section">
        <p className="eyebrow">{t.common.soon.title}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-lg text-fg-muted">{t.common.soon.text}</p>
      </section>
      <SupportBand />
    </>
  )
}
