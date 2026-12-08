import { createServerFn } from '@tanstack/react-start'
import { supabase } from './supabase'
import { nextGeneralAssembly } from './dates'

export type NewsItem = {
  id: string
  slug: string
  kind: 'article' | 'event'
  title: string
  excerpt: string
  date: string // ISO
  illustration: 'education' | 'water' | 'community' | 'hope'
  imageUrl?: string | null
}

/**
 * Contenus de départ : uniquement des faits fournis par l'association.
 * Ils seront remplacés par les actualités saisies dans l'administration.
 */
function seedNews(): NewsItem[] {
  const ag = nextGeneralAssembly()
  return [
    {
      id: 'ag-annuelle',
      slug: 'assemblee-generale-annuelle',
      kind: 'event',
      title: 'Assemblée générale annuelle',
      excerpt:
        "Chaque année, le 3e dimanche de décembre, les membres se réunissent pour faire le bilan des actions et approuver les comptes. Lieu et horaire : [À compléter].",
      date: ag.toISOString(),
      illustration: 'community',
    },
    {
      id: 'declaration',
      slug: 'declaration-association',
      kind: 'article',
      title: "Déclaration officielle de l'association",
      excerpt:
        "Le 5 novembre 2025, la déclaration de Semeurs d'Espérance a été déposée auprès du Ministère de l'Administration territoriale.",
      date: '2025-11-05T00:00:00.000Z',
      illustration: 'hope',
    },
    {
      id: 'creation',
      slug: 'naissance-semeurs-esperance',
      kind: 'article',
      title: "Naissance de Semeurs d'Espérance",
      excerpt:
        "Le 3 novembre 2025, à Lomé, l'Assemblée générale constitutive a donné vie à notre association, autour d'une devise : Foi – Action – Vivre ensemble.",
      date: '2025-11-03T00:00:00.000Z',
      illustration: 'education',
    },
  ]
}

/** Dernières actualités : Supabase si configuré, sinon contenus de départ. */
export const getLatestNews = createServerFn({ method: 'GET' }).handler(async (): Promise<NewsItem[]> => {
  if (supabase) {
    const { data, error } = await supabase
      .from('news')
      .select('id, slug, kind, title, excerpt, date:published_at, illustration, imageUrl:image_url')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .limit(3)
    if (!error && data && data.length > 0) return data as NewsItem[]
  }
  return seedNews()
})
