/**
 * Internationalisation et contenus modifiables.
 *
 * - Tous les textes du site vivent dans src/i18n/<langue>/*.json.
 * - Pour ajouter l'anglais : copier le dossier fr/ en en/, traduire, puis
 *   l'enregistrer dans `dictionaries` ci-dessous.
 * - Les textes modifiés depuis l'administration (table `site_content`) remplacent
 *   les valeurs par défaut, clé par clé (ex. « home.hero.title »).
 */
import { useMemo } from 'react'
import { useMatch } from '@tanstack/react-router'
import common from './fr/common.json'
import settings from './fr/settings.json'
import home from './fr/home.json'
import about from './fr/about.json'
import values from './fr/values.json'
import actions from './fr/actions.json'
import news from './fr/news.json'
import gallery from './fr/gallery.json'
import projects from './fr/projects.json'
import donate from './fr/donate.json'
import join from './fr/join.json'
import contact from './fr/contact.json'
import legal from './fr/legal.json'
import admin from './fr/admin.json'

const fr = { common, settings, home, about, values, actions, news, gallery, projects, donate, join, contact, legal, admin }

export type Dictionary = typeof fr
export type Namespace = keyof Dictionary
export type Locale = 'fr'
export type ContentOverrides = Record<string, string>

export const dictionaries: Record<Locale, Dictionary> = { fr }
export const defaultLocale: Locale = 'fr'

/** Espaces de noms modifiables depuis l'administration (les textes de l'admin ne le sont pas). */
export const editableNamespaces = [
  'settings', 'common', 'home', 'about', 'values', 'actions', 'news', 'gallery', 'projects', 'donate', 'join', 'contact', 'legal',
] as const satisfies readonly Namespace[]

/** Marqueur des informations manquantes. */
export const PLACEHOLDER = '[À compléter]'

export function isPlaceholder(v: string | null | undefined) {
  return !v || v.trim() === '' || v.includes(PLACEHOLDER)
}

/** Aplatit un dictionnaire : { a: { b: 'x' } } -> { 'a.b': 'x' }. */
export function flatten(obj: unknown, prefix = '', out: Record<string, string> = {}) {
  if (typeof obj === 'string') out[prefix] = obj
  else if (Array.isArray(obj)) obj.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out))
  else if (obj && typeof obj === 'object')
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out)
  return out
}

/** Applique les textes modifiés sur une copie du dictionnaire (seules les clés existantes). */
export function applyOverrides(dict: Dictionary, overrides?: ContentOverrides | null): Dictionary {
  if (!overrides || Object.keys(overrides).length === 0) return dict
  const copy = structuredClone(dict) as Record<string, unknown>
  for (const [key, value] of Object.entries(overrides)) {
    const parts = key.split('.')
    let node: any = copy
    for (let i = 0; i < parts.length - 1 && node; i++) node = node[parts[i]]
    const last = parts[parts.length - 1]
    if (node && typeof node[last] === 'string') node[last] = value
  }
  return copy as Dictionary
}

export function getDictionary(locale: Locale = defaultLocale, overrides?: ContentOverrides | null): Dictionary {
  return applyOverrides(dictionaries[locale] ?? dictionaries[defaultLocale], overrides)
}

/** Récupère les textes modifiés chargés par la route racine (pour les fonctions head). */
export function overridesFromMatches(matches: Array<{ routeId: string; loaderData?: unknown }>) {
  const root = matches.find((m) => m.routeId === '__root__')
  return (root?.loaderData as { content?: ContentOverrides } | undefined)?.content
}

/** Hook : dictionnaire courant, textes de l'administration compris. */
export function useT(locale: Locale = defaultLocale) {
  const root = useMatch({ from: '__root__', shouldThrow: false })
  const overrides = (root?.loaderData as { content?: ContentOverrides } | undefined)?.content
  return useMemo(() => getDictionary(locale, overrides), [locale, overrides])
}

/** Remplace les variables {nom} dans un texte. */
export function format(text: string, vars: Record<string, string | number> = {}) {
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`))
}
