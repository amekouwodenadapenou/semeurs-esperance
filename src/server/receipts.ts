/**
 * Génération des reçus PDF (côté serveur uniquement).
 *
 * 1. Vérifie que l'appelant est un administrateur (jeton Supabase).
 * 2. Construit le PDF : logo, coordonnées, numéro unique, montant en chiffres
 *    et en lettres, motif.
 * 3. Le dépose dans le stockage privé « receipts ».
 * 4. L'envoie au donateur par e-mail, si demandé et configuré :
 *    boîte mail SMTP (Hostinger par défaut) ou, à défaut, Resend.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import nodemailer from 'nodemailer'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import logoDataUrl from './assets/receipt-logo.png?inline'
import { format, getDictionary, isPlaceholder } from '~/i18n'
import { amountToWords } from '~/lib/numberToWords'
import { brand, hexToRgb01 } from '~/styles/tokens'
import type { Payment } from '~/lib/types'

export type ReceiptResult = {
  ok: boolean
  number?: string
  emailed?: boolean
  emailSkipped?: 'noEmail' | 'noEmailService' | string
  error?: string
}

const color = (hex: string) => rgb(...hexToRgb01(hex))

function env(name: string) {
  const v = process.env[name] ?? (import.meta.env as Record<string, string | undefined>)[name]
  return v && v.trim() ? v.trim() : undefined
}

function adminClient(): SupabaseClient {
  const url = env('VITE_SUPABASE_URL')
  const key = env('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) throw new Error('Configuration serveur incomplète : SUPABASE_SERVICE_ROLE_KEY manquante.')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

async function assertAdmin(sb: SupabaseClient, accessToken: string) {
  const { data, error } = await sb.auth.getUser(accessToken)
  if (error || !data.user) throw new Error('Session invalide. Reconnectez-vous.')
  const { data: row } = await sb.from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
  if (!row) throw new Error('Accès réservé aux administrateurs.')
}

/** Les polices standard des PDF ne couvrent que l'alphabet latin courant. */
function pdfSafe(text: string) {
  const map: Record<string, string> = {
    ' ': ' ', ' ': ' ', 'ɔ': 'o', 'Ɔ': 'O', 'ɛ': 'e', 'Ɛ': 'E', 'ŋ': 'n', 'Ŋ': 'N', 'ɖ': 'd', 'Ɖ': 'D',
    'ƒ': 'f', 'Ƒ': 'F', 'ɣ': 'g', 'Ɣ': 'G', 'ʋ': 'v', 'Ʋ': 'V', '…': '...',
  }
  return text.replace(/[^\x20-\x7E -ÿŒœ–—‘’“”€]/g, (ch) => {
    if (map[ch]) return map[ch]
    const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '')
    return /^[\x20-\x7E]$/.test(base) ? base : '?'
  })
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const lines: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(test, size) > maxWidth && line) { lines.push(line); line = word } else line = test
    }
    lines.push(line)
  }
  return lines
}

function money(amount: number, currency: string) {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(amount).replace(/[  ]/g, ' ')} ${currency}`
}

function dateFr(d: string | Date) {
  const date = typeof d === 'string' ? new Date(d.length === 10 ? `${d}T00:00:00Z` : d) : d
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
}

export async function buildReceiptPdf(payment: Payment, overrides: Record<string, string>): Promise<Uint8Array> {
  const t = getDictionary('fr', overrides)
  const r = t.admin.receipt
  const st = t.settings
  const pdf = await PDFDocument.create()
  pdf.setTitle(`${r.title} ${payment.receipt_number}`)
  pdf.setAuthor(t.common.org.name)
  pdf.setCreator(t.common.org.name)
  const page: PDFPage = pdf.addPage([595.28, 841.89]) // A4
  const { width, height } = page.getSize()
  const sans = await pdf.embedFont(StandardFonts.Helvetica)
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const serif = await pdf.embedFont(StandardFonts.TimesRomanBold)
  const serifItalic = await pdf.embedFont(StandardFonts.TimesRomanItalic)
  const M = 50
  const draw = (text: string, x: number, y: number, size: number, font: PDFFont = sans, c: string = brand.ink) =>
    page.drawText(pdfSafe(text), { x, y, size, font, color: color(c) })

  // Bandeau supérieur
  page.drawRectangle({ x: 0, y: height - 8, width, height: 8, color: color(brand.forest) })
  const logo = await pdf.embedPng(Buffer.from(logoDataUrl.split(',')[1], 'base64'))
  const logoW = 78
  const logoH = (logo.height / logo.width) * logoW
  page.drawImage(logo, { x: M, y: height - 40 - logoH, width: logoW, height: logoH })

  let y = height - 52
  const tx = M + logoW + 16
  draw(t.common.org.nameUpper, tx, y, 17, serif)
  y -= 16
  draw(`« ${t.common.org.motto} »`, tx, y, 10.5, serifItalic, brand.forestDark)
  y -= 15
  const a = t.common.org.address
  for (const line of [a.line1, `${a.line2} — ${a.city}`]) { draw(line, tx, y, 8.5, sans, brand.inkSoft); y -= 11 }
  const contact = [
    !isPlaceholder(st.contact.phone) ? `Tél. ${st.contact.phone}` : null,
    !isPlaceholder(st.contact.email) ? st.contact.email : null,
  ].filter(Boolean).join('  ·  ')
  if (contact) { draw(contact, tx, y, 8.5, sans, brand.inkSoft); y -= 11 }
  if (!isPlaceholder(st.legal.registration)) { draw(`${r.registration} ${st.legal.registration}`, tx, y, 8.5, sans, brand.inkSoft); y -= 11 }

  // Titre du reçu (à droite)
  const title = r.title
  draw(title, width - M - serif.widthOfTextAtSize(title, 30), height - 62, 30, serif, brand.forestDark)
  const num = `${r.number} ${payment.receipt_number}`
  draw(num, width - M - sansBold.widthOfTextAtSize(num, 12), height - 82, 12, sansBold)
  const issued = `${r.date} : ${dateFr(new Date())}`
  draw(issued, width - M - sans.widthOfTextAtSize(issued, 9), height - 97, 9, sans, brand.inkSoft)

  y = Math.min(y, height - 128) - 6
  page.drawLine({ start: { x: M, y }, end: { x: width - M, y }, thickness: 1.5, color: color(brand.flame) })
  y -= 34

  // Corps
  const kindLabel = t.admin.options.paymentKind[payment.kind] ?? payment.kind
  const methodLabel = t.admin.options.paymentMethod[payment.method] ?? payment.method
  const labelW = 150
  const valueW = width - 2 * M - labelW
  const row = (label: string, value: string, opts: { size?: number; font?: PDFFont; c?: string } = {}) => {
    const size = opts.size ?? 11
    const lines = wrap(pdfSafe(value), opts.font ?? sans, size, valueW)
    draw(label, M, y, 9.5, sansBold, brand.inkSoft)
    lines.forEach((l, i) => draw(l, M + labelW, y - i * (size + 4), size, opts.font ?? sans, opts.c ?? brand.ink))
    y -= Math.max(1, lines.length) * (size + 4) + 14
  }
  row(r.receivedFrom, payment.payer_name, { size: 13, font: sansBold })

  // Encadré du montant
  const boxH = 58
  page.drawRectangle({ x: M, y: y - boxH + 16, width: width - 2 * M, height: boxH, color: color(brand.cream), borderColor: color(brand.forest), borderWidth: 0.8 })
  draw(r.amount, M + 14, y - 17, 9.5, sansBold, brand.inkSoft)
  draw(money(Number(payment.amount), payment.currency), M + labelW, y - 21, 22, sansBold, brand.forestDark)
  y -= boxH + 14
  row(r.amountWords, amountToWords(Number(payment.amount), payment.currency), { font: serifItalic, size: 11.5 })
  row(r.kind, kindLabel)
  if (payment.reason) row(r.reason, payment.reason)
  row(r.method, methodLabel)
  row(r.paidAt, dateFr(payment.paid_at))

  // Remerciements et signature
  y -= 10
  for (const l of wrap(pdfSafe(r.thanks), serifItalic, 12, width - 2 * M)) { draw(l, M, y, 12, serifItalic, brand.forestDark); y -= 16 }
  y -= 40
  const sigRole = isPlaceholder(t.settings.receipt.signatoryRole) ? r.signature : t.settings.receipt.signatoryRole
  const sigName = t.settings.receipt.signatoryName
  const sigX = width - M - 200
  page.drawLine({ start: { x: sigX, y }, end: { x: width - M, y }, thickness: 0.6, color: color(brand.inkSoft) })
  draw(pdfSafe(sigRole), sigX, y - 14, 9, sans, brand.inkSoft)
  if (!isPlaceholder(sigName) && sigName.trim()) draw(pdfSafe(sigName), sigX, y - 28, 10, sansBold, brand.ink)

  // Pied de page
  page.drawLine({ start: { x: M, y: 62 }, end: { x: width - M, y: 62 }, thickness: 0.5, color: color(brand.cream) })
  const foot = `${t.common.org.name} — ${r.footer}`
  for (const [i, l] of wrap(pdfSafe(foot), sans, 7.5, width - 2 * M).entries())
    draw(l, (width - sans.widthOfTextAtSize(l, 7.5)) / 2, 48 - i * 10, 7.5, sans, brand.inkSoft)
  page.drawRectangle({ x: 0, y: 0, width, height: 6, color: color(brand.flame) })

  return pdf.save()
}

async function sendEmail(payment: Payment, pdf: Uint8Array, overrides: Record<string, string>) {
  const smtpUser = env('SMTP_USER')
  const smtpPass = env('SMTP_PASSWORD')
  const key = env('RESEND_API_KEY')
  const useSmtp = Boolean(smtpUser && smtpPass)
  const t = getDictionary('fr', overrides)
  // Expéditeur SMTP : l'adresse de contact du site si elle est sur le même domaine que la boîte
  // (ex. contact@semeursdesperance.de, alias de la boîte), sinon la boîte elle-même.
  const contact = t.settings.contact.email
  const sameDomain = !isPlaceholder(contact) && smtpUser?.split('@')[1]?.toLowerCase() === contact.split('@')[1]?.toLowerCase()
  const smtpFrom = env('SMTP_FROM') ?? (sameDomain ? contact : smtpUser)
  const from = env('RECEIPT_FROM_EMAIL') ?? (useSmtp ? `"${t.common.org.name}" <${smtpFrom}>` : undefined)
  if (!from || (!useSmtp && !key)) return { sent: false, reason: 'noEmailService' as const }
  if (!payment.payer_email) return { sent: false, reason: 'noEmail' as const }
  const r = t.admin.receipt
  const vars = {
    name: payment.payer_name,
    number: payment.receipt_number,
    kind: (t.admin.options.paymentKind[payment.kind] ?? payment.kind).toLowerCase(),
    amount: money(Number(payment.amount), payment.currency),
    date: dateFr(payment.paid_at),
  }
  const replyTo = isPlaceholder(t.settings.contact.email) ? undefined : t.settings.contact.email
  const filename = `recu-${payment.receipt_number}.pdf`

  if (useSmtp) {
    try {
      const port = Number(env('SMTP_PORT') ?? 465)
      const transport = nodemailer.createTransport({
        host: env('SMTP_HOST') ?? 'smtp.hostinger.com',
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
      })
      await transport.sendMail({
        from,
        to: payment.payer_email,
        replyTo,
        subject: format(r.emailSubject, vars),
        text: format(r.emailBody, vars),
        attachments: [{ filename, content: Buffer.from(pdf), contentType: 'application/pdf' }],
      })
      return { sent: true as const }
    } catch (err) {
      return { sent: false, reason: `SMTP : ${(err as Error).message.slice(0, 200)}` }
    }
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [payment.payer_email],
      reply_to: replyTo,
      subject: format(r.emailSubject, vars),
      text: format(r.emailBody, vars),
      attachments: [{ filename, content: Buffer.from(pdf).toString('base64') }],
    }),
  })
  if (!res.ok) return { sent: false, reason: `Resend ${res.status} : ${(await res.text()).slice(0, 200)}` }
  return { sent: true as const }
}

export async function processReceipt(input: { paymentId: string; accessToken: string; sendEmail: boolean }): Promise<ReceiptResult> {
  try {
    const sb = adminClient()
    await assertAdmin(sb, input.accessToken)
    const { data: payment, error } = await sb.from('payments').select('*').eq('id', input.paymentId).single()
    if (error || !payment) throw new Error('Paiement introuvable.')
    const p = payment as Payment
    const { data: content } = await sb.from('site_content').select('key, value').eq('locale', 'fr')
    const overrides = Object.fromEntries((content ?? []).map((c) => [c.key, c.value]))

    const pdf = await buildReceiptPdf(p, overrides)
    const path = `${p.paid_at.slice(0, 4)}/${p.receipt_number}.pdf`
    const up = await sb.storage.from('receipts').upload(path, pdf, { contentType: 'application/pdf', upsert: true })
    if (up.error) throw new Error(`Stockage du reçu : ${up.error.message}`)
    await sb.from('payments').update({ receipt_path: path, receipt_generated_at: new Date().toISOString() }).eq('id', p.id)

    if (!input.sendEmail) return { ok: true, number: p.receipt_number, emailed: false }
    const mail = await sendEmail(p, pdf, overrides)
    if (mail.sent) {
      await sb.from('payments').update({ email_sent_at: new Date().toISOString() }).eq('id', p.id)
      return { ok: true, number: p.receipt_number, emailed: true }
    }
    return { ok: true, number: p.receipt_number, emailed: false, emailSkipped: mail.reason }
  } catch (err) {
    return { ok: false, error: (err as Error).message }
  }
}
