/**
 * Alerte par e-mail à l'association quand un formulaire du site est envoyé
 * (contact, bénévole / adhésion, lettre d'information).
 * Utilise la même boîte mail SMTP que les reçus (SMTP_USER / SMTP_PASSWORD).
 * Destinataire : NOTIFY_EMAIL, sinon l'adresse de contact du site.
 * Un échec d'envoi n'empêche jamais l'enregistrement du message.
 */
import nodemailer from 'nodemailer'
import { getDictionary, isPlaceholder } from '~/i18n'

function env(name: string) {
  const v = process.env[name]
  return v && v.trim() ? v.trim() : undefined
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 180)

export async function notifyAssociation(input: { subject: string; lines: Array<[string, string | null | undefined]>; replyTo?: string }) {
  const user = env('SMTP_USER')
  const pass = env('SMTP_PASSWORD')
  if (!user || !pass) return
  const t = getDictionary('fr', {})
  const contact = t.settings.contact.email
  const to = env('NOTIFY_EMAIL') ?? (isPlaceholder(contact) ? user : contact)
  const sameDomain = !isPlaceholder(contact) && user.split('@')[1]?.toLowerCase() === contact.split('@')[1]?.toLowerCase()
  const from = `"${t.common.org.name} — site web" <${env('SMTP_FROM') ?? (sameDomain ? contact : user)}>`
  const text = [
    ...input.lines.filter(([, v]) => v && String(v).trim()).map(([k, v]) => `${k} : ${v}`),
    '',
    '—',
    'Message envoyé depuis le site semeursdesperance.de.',
    'Il est aussi enregistré dans l\'administration du site.',
    input.replyTo ? 'Répondez directement à cet e-mail pour écrire à l\'expéditeur.' : '',
  ].join('\n')
  try {
    const port = Number(env('SMTP_PORT') ?? 465)
    const transport = nodemailer.createTransport({
      host: env('SMTP_HOST') ?? 'smtp.hostinger.com',
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    })
    await transport.sendMail({ from, to, replyTo: input.replyTo, subject: oneLine(input.subject), text })
  } catch (err) {
    console.error('[notify] envoi impossible :', (err as Error).message)
  }
}
