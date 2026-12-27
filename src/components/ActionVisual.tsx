import { illustrations } from '~/components/illustrations'
import type { ActionCategory, Illustration } from '~/lib/types'

const byCategory: Record<ActionCategory, Illustration> = { education: 'education', water: 'water', advocacy: 'advocacy' }

/** Photos par défaut des trois actions (Adobe Stock, sous licence), remplaçables depuis l'administration. */
const photoByCategory: Record<ActionCategory, string> = {
  education: '/photos/actions/education',
  water: '/photos/actions/eau-potable',
  advocacy: '/photos/actions/sensibilisation',
}

/** Images par défaut des actualités de départ (images symboliques générées, sans personne identifiable). */
const photoByNews: Record<string, string> = {
  'assemblee-generale': '/photos/news/assemblee-generale',
  'declaration-association': '/photos/news/declaration-association',
  'naissance-semeurs-esperance': '/photos/news/naissance-semeurs-esperance',
}

/** Image envoyée depuis l'administration, sinon photo par défaut, sinon illustration du thème. */
export function Visual({ imageUrl, illustration, category, newsSlug, alt = '', className = 'aspect-[16/10] w-full' }: {
  imageUrl?: string | null; illustration?: Illustration; category?: ActionCategory; newsSlug?: string; alt?: string; className?: string
}) {
  if (imageUrl) return <img src={imageUrl} alt={alt} loading="lazy" decoding="async" className={`${className} object-cover`} />
  const newsBase = newsSlug ? photoByNews[newsSlug] : undefined
  if (newsBase) {
    return (
      <img src={`${newsBase}-1152.webp`} srcSet={`${newsBase}-640.webp 640w, ${newsBase}-1152.webp 1152w`}
        sizes="(min-width: 1024px) 50vw, 100vw" width={1152} height={720}
        alt={alt} loading="lazy" decoding="async" className={`${className} object-cover`} />
    )
  }
  if (category && !illustration) {
    const base = photoByCategory[category]
    return (
      <img src={`${base}-1200.webp`} srcSet={`${base}-640.webp 640w, ${base}-1200.webp 1200w`}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" width={1200} height={750}
        alt={alt} loading="lazy" decoding="async" className={`${className} object-cover`} />
    )
  }
  const Img = illustrations[illustration ?? (category ? byCategory[category] : 'hope')] ?? illustrations.hope
  return <Img className={`${className} h-auto`} />
}
