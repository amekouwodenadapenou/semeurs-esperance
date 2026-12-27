import { illustrations } from '~/components/illustrations'
import type { ActionCategory, Illustration } from '~/lib/types'

const byCategory: Record<ActionCategory, Illustration> = { education: 'education', water: 'water', advocacy: 'advocacy' }

/** Photos par défaut des trois actions (Adobe Stock, sous licence), remplaçables depuis l'administration. */
const photoByCategory: Record<ActionCategory, string> = {
  education: '/photos/actions/education',
  water: '/photos/actions/eau-potable',
  advocacy: '/photos/actions/sensibilisation',
}

/** Image envoyée depuis l'administration, sinon photo de l'action, sinon illustration du thème. */
export function Visual({ imageUrl, illustration, category, alt = '', className = 'aspect-[16/10] w-full' }: {
  imageUrl?: string | null; illustration?: Illustration; category?: ActionCategory; alt?: string; className?: string
}) {
  if (imageUrl) return <img src={imageUrl} alt={alt} loading="lazy" decoding="async" className={`${className} object-cover`} />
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
