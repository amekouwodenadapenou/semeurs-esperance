import { createServerFn } from '@tanstack/react-start'
import type { ReceiptResult } from '~/server/receipts'

/**
 * Génère (ou régénère) le reçu PDF d'un paiement et l'envoie par e-mail si demandé.
 * Le code serveur est chargé à la demande : il n'est jamais envoyé au navigateur.
 */
export const generateReceipt = createServerFn({ method: 'POST' })
  .validator((d: { paymentId: string; accessToken: string; sendEmail: boolean }) => d)
  .handler(async ({ data }): Promise<ReceiptResult> => {
    const { processReceipt } = await import('~/server/receipts')
    return processReceipt(data)
  })
