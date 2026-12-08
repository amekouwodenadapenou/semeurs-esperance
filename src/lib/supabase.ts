import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** Côté serveur, une base qui tarde ne doit jamais bloquer l'affichage des pages. */
const serverFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(4000) })

/**
 * Client Supabase public (clé anonyme, protégée par les règles RLS).
 * Tant que les variables d'environnement ne sont pas définies, le site
 * fonctionne avec les contenus par défaut (fichiers de traduction + données de départ).
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, typeof window === 'undefined'
        ? { global: { fetch: serverFetch }, auth: { persistSession: false, autoRefreshToken: false } }
        : undefined)
    : null
export const isSupabaseConfigured = supabase !== null
