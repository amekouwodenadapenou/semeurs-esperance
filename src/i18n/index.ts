/**
 * Internationalisation.
 * Tous les textes du site vivent dans src/i18n/<langue>/*.json.
 * Pour ajouter l'anglais : copier le dossier fr/ en en/, traduire,
 * puis l'enregistrer dans `dictionaries` ci-dessous.
 *
 * Les textes modifiés depuis l'administration (table `site_content`)
 * viendront surcharger ces valeurs par défaut, clé par clé.
 */
import frCommon from './fr/common.json'
import frHome from './fr/home.json'

const fr = { common: frCommon, home: frHome }

export type Dictionary = typeof fr
export type Locale = 'fr'

export const dictionaries: Record<Locale, Dictionary> = { fr }
export const defaultLocale: Locale = 'fr'

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale]
}

/** Remplace les variables {nom} dans un texte. */
export function format(text: string, vars: Record<string, string | number> = {}) {
  return text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`))
}

/** Hook simple : le français est la seule langue pour l'instant. */
export function useT(locale: Locale = defaultLocale) {
  return getDictionary(locale)
}

/** Marqueur des informations manquantes, repérable et modifiable dans l'admin. */
export const PLACEHOLDER = frCommon.placeholder
