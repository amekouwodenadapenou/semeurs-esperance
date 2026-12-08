import { nextGeneralAssembly } from './dates'
import type { NewsItem } from './types'

/** Événement fixe : l'Assemblée générale annuelle (3e dimanche de décembre). */
export function assemblyEvent(text: string, title: string): NewsItem {
  const date = nextGeneralAssembly().toISOString()
  return {
    id: 'assemblee-generale', slug: 'assemblee-generale', kind: 'event', title, excerpt: text, body: text,
    published_at: date, event_date: date, location: null, illustration: 'community', image_url: null,
  }
}
