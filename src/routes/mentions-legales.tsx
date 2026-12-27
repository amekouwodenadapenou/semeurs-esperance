import { createFileRoute, Link } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { pageHead } from '~/lib/seo'
import { Phones, Value } from '~/components/ui/Placeholder'
import { LegalSection } from '~/components/LegalSection'

export const Route = createFileRoute('/mentions-legales')({
  head: pageHead('/mentions-legales', (t) => t.legal.notice.seo),
  component: LegalNotice,
})

function LegalNotice() {
  const t = useT()
  const l = t.legal.notice
  const a = t.common.org.address
  return (
    <article className="container-page max-w-3xl py-10 sm:py-14">
      <h1 className="mb-6 text-4xl font-medium sm:text-5xl">{l.title}</h1>
      <LegalSection title={l.publisher}>
        <p>{l.publisherText}</p>
        <p><strong className="text-fg">{l.seat} :</strong> {a.line1}, {a.line2}, {a.city}</p>
        <p><strong className="text-fg">{l.registration} :</strong> <Value value={t.settings.legal.registration} /></p>
      </LegalSection>
      <LegalSection title={l.director}><p>{l.directorText}</p></LegalSection>
      <LegalSection title={l.contact}>
        <p>E-mail : <Value value={t.settings.contact.email} href={`mailto:${t.settings.contact.email}`} /></p>
        <p>Téléphone : <Phones value={t.settings.contact.phone} className="align-top" /></p>
      </LegalSection>
      <LegalSection title={l.host}><p><Value value={t.settings.legal.host} /></p></LegalSection>
      <LegalSection title={l.ip}><p>{l.ipText}</p></LegalSection>
      <LegalSection title={l.privacy}>
        <p>{l.privacyText} <Link to="/confidentialite" className="text-primary underline">{t.legal.privacy.title}</Link></p>
      </LegalSection>
    </article>
  )
}
