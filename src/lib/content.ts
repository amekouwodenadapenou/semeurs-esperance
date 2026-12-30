/**
 * Lecture des contenus publics (côté serveur).
 * Si Supabase n'est pas configuré, ou en cas d'erreur, on revient aux contenus
 * de départ : le site reste toujours consultable.
 */
import { createServerFn } from '@tanstack/react-start'
import { supabase } from './supabase'
import { defaultActions, defaultNews, defaultTeam } from '~/data/defaults'
import type { ActionItem, GalleryPhoto, NewsItem, Partner, Project, TeamMember } from './types'
import type { ContentOverrides } from '~/i18n'

/**
 * Petit cache mémoire côté serveur (60 s) : moins d'appels à la base, pages plus
 * rapides. Une modification faite dans l'administration apparaît en moins d'une minute.
 */
const TTL = 60_000
const cache = new Map<string, { at: number; value: unknown }>()
async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value as T
  const value = await load()
  cache.set(key, { at: Date.now(), value })
  return value
}

export const getSiteContent = createServerFn({ method: 'GET' }).handler(async (): Promise<ContentOverrides> => {
  if (!supabase) return {}
  const sb = supabase
  return cached('content', async () => {
    const { data, error } = await sb.from('site_content').select('key, value').eq('locale', 'fr')
    if (error || !data) return {}
    return Object.fromEntries(data.map((r) => [r.key, r.value]))
  })
})

export const getActions = createServerFn({ method: 'GET' }).handler(async (): Promise<ActionItem[]> => {
  if (!supabase) return defaultActions
  const sb = supabase
  return cached('actions', async () => {
  const { data, error } = await sb
    .from('actions')
    .select('id, slug, category, tag, title, summary, description, image_url')
    .eq('published', true)
    .order('sort_order')
  return !error && data && data.length ? (data as ActionItem[]) : defaultActions
  })
})

export const getTeam = createServerFn({ method: 'GET' }).handler(async (): Promise<TeamMember[]> => {
  if (!supabase) return defaultTeam
  const sb = supabase
  return cached('team', async () => {
  const { data, error } = await sb
    .from('team_members').select('id, name, role, photo_url').eq('published', true).order('sort_order')
  return !error && data && data.length ? (data as TeamMember[]) : defaultTeam
  })
})

export const getPartners = createServerFn({ method: 'GET' }).handler(async (): Promise<Partner[]> => {
  if (!supabase) return []
  const sb = supabase
  return cached('partners', async () => {
  const { data, error } = await sb
    .from('partners').select('id, name, description, logo_url, website').eq('published', true).order('sort_order')
  return !error && data ? (data as Partner[]) : []
  })
})

export const getGallery = createServerFn({ method: 'GET' }).handler(async (): Promise<GalleryPhoto[]> => {
  if (!supabase) return []
  const sb = supabase
  return cached('gallery', async () => {
    const { data, error } = await sb
      .from('gallery_photos').select('id, image_url, caption, category, taken_on')
      .eq('published', true).order('sort_order').order('taken_on', { ascending: false, nullsFirst: false })
    return !error && data ? (data as GalleryPhoto[]) : []
  })
})

export const getProjects = createServerFn({ method: 'GET' }).handler(async (): Promise<Project[]> => {
  if (!supabase) return []
  const sb = supabase
  return cached('projects', async () => {
    const { data, error } = await sb
      .from('projects').select('id, title, category, summary, description, location, completed_on, beneficiaries, image_url')
      .eq('published', true).order('sort_order').order('completed_on', { ascending: false, nullsFirst: false })
    return !error && data ? (data as Project[]) : []
  })
})

const newsColumns = 'id, slug, kind, title, excerpt, body, published_at, event_date, location, illustration, image_url'

export const getNews = createServerFn({ method: 'GET' })
  .validator((limit: number | undefined) => limit)
  .handler(async ({ data: limit }): Promise<NewsItem[]> => {
    if (!supabase) return limit ? defaultNews.slice(0, limit) : defaultNews
    const sb = supabase
    return cached(`news:${limit ?? 'all'}`, async () => {
    let q = sb.from('news').select(newsColumns).eq('published', true).order('published_at', { ascending: false })
    if (limit) q = q.limit(limit)
    const { data, error } = await q
    if (error || !data) return defaultNews
    return data as NewsItem[]
    })
  })

export const getNewsBySlug = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<NewsItem | null> => {
    if (!supabase) return defaultNews.find((n) => n.slug === slug) ?? null
    const { data } = await supabase.from('news').select(newsColumns).eq('slug', slug).eq('published', true).maybeSingle()
    return (data as NewsItem | null) ?? defaultNews.find((n) => n.slug === slug) ?? null
  })
