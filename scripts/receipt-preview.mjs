// Aperçu d'un reçu PDF avec un paiement fictif (aucune donnée réelle) : npm run receipt:preview
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'
const server = await createServer({ configFile: false, root: process.cwd(), resolve: { tsconfigPaths: true }, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { buildReceiptPdf } = await server.ssrLoadModule('/src/server/receipts.ts')
const payment = { id: 'x', receipt_number: 'SE-2026-0001', kind: 'don', payer_name: 'Kossi Ɛyram Adɔ (exemple)', payer_email: 'test@example.org', amount: 125000, currency: 'FCFA', method: 'tmoney', reason: 'Don pour la construction de salles de classe', paid_at: '2026-12-08', member_id: null, receipt_path: null, receipt_generated_at: null, email_sent_at: null, notes: null, created_at: '' }
const pdf = await buildReceiptPdf(payment, { 'settings.contact.email': 'contact@exemple.org' })
writeFileSync(process.argv[2] ?? 'apercu-recu.pdf', pdf)
console.log('bytes', pdf.length)
await server.close()
