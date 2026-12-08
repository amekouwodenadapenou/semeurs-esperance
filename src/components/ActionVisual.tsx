import { illustrations } from '~/components/illustrations'
import type { ActionCategory, Illustration } from '~/lib/types'

const byCategory: Record<ActionCategory, Illustration> = { education: 'education', water: 'water', advocacy: 'advocacy' }

/** Image envoyée depuis l'administration, sinon illustration du thème. */
export function Visual({ imageUrl, illustration, category, alt = '', className = 'aspect-[16/10] w-full' }: {
  imageUrl?: string | null; illustration?: Illustration; category?: ActionCategory; alt?: string; className?: string
}) {
  if (imageUrl) return <img src={imageUrl} alt={alt} loading="lazy" decoding="async" className={`${className} object-cover`} />
  const Img = illustrations[illustration ?? (category ? byCategory[category] : 'hope')] ?? illustrations.hope
  return <Img className={`${className} h-auto`} />
}
