import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Client Supabase public (clé anonyme, protégée par les règles RLS).
 * Tant que les variables d'environnement ne sont pas définies, le site
 * fonctionne avec les contenus par défaut (fichiers de traduction + données de départ).
 */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey) : null
export const isSupabaseConfigured = supabase !== null
