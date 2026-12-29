import { getDictionary, overridesFromMatches, type Dictionary } from '~/i18n'

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://semeursdesperance.de'

type SeoInput = {
  title: string
  description?: string
  path?: string
  image?: string
  noindex?: boolean
}

/** Balises SEO communes à chaque page : title, description, Open Graph, Twitter. */
export function seo({ title, description, path = '/', image = '/brand/og-image.jpg', noindex }: SeoInput) {
  const t = getDictionary()
  const desc = description ?? t.common.seo.defaultDescription
  const url = new URL(path, SITE_URL).toString()
  const img = new URL(image, SITE_URL).toString()
  return {
    meta: [
      { title },
      { name: 'description', content: desc },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: t.common.org.name },
      { property: 'og:locale', content: 'fr_FR' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: desc },
      { property: 'og:url', content: url },
      { property: 'og:image', content: img },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: desc },
      ...(noindex ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

/**
 * Fabrique la fonction `head` d'une page à partir de ses textes SEO
 * (en tenant compte des textes modifiés dans l'administration).
 */
export function pageHead(path: string, pick: (t: Dictionary) => { title: string; description: string }) {
  return ({ matches }: { matches: Array<{ routeId: string; loaderData?: unknown }> }) => {
    const t = getDictionary('fr', overridesFromMatches(matches))
    return seo({ ...pick(t), path })
  }
}
