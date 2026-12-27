import { useT } from '~/i18n'

export type PagePhotoName = 'nos-actions' | 'faire-un-don' | 'a-propos' | 'devenir-membre' | 'nos-valeurs' | 'actualites'

/**
 * Photo d'en-tête d'une page (photos Adobe Stock sous licence, en attendant les vraies photos de l'association).
 * Format 16:10, version légère (640 px) servie sur mobile.
 */
export function PagePhoto({ name, className = '' }: { name: PagePhotoName; className?: string }) {
  const t = useT()
  const base = `/photos/pages/${name}`
  return (
    <img src={`${base}-1200.webp`} srcSet={`${base}-640.webp 640w, ${base}-1200.webp 1200w`}
      sizes="(min-width: 1024px) 45vw, 100vw" width={1200} height={750}
      alt={t.common.pagePhotos[name]} decoding="async" fetchPriority="high"
      className={`aspect-[16/10] w-full object-cover ${className}`} />
  )
}
