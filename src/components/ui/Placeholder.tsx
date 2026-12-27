import { PLACEHOLDER, isPlaceholder } from '~/i18n'

/**
 * Affiche un texte d'attente « [À compléter] » bien visible.
 * Toute information manquante passe par ce composant (ou par la fonction
 * withPlaceholders) afin d'être repérée et remplie depuis l'administration.
 */
export function Placeholder({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-dashed border-flame-500/60 bg-flame-50 px-1.5 py-0.5 text-[0.85em] font-medium text-flame-700 ${className}`}
      title="Information à compléter depuis l'administration"
    >
      {label ? `${label} ${PLACEHOLDER}` : PLACEHOLDER}
    </span>
  )
}

/** Met en évidence chaque occurrence de « [À compléter] » dans un texte. */
export function withPlaceholders(text: string) {
  const parts = text.split(PLACEHOLDER)
  return parts.flatMap((p, i) => (i === 0 ? [p] : [<Placeholder key={i} />, p]))
}

/** Affiche une valeur, ou « [À compléter] » si elle n'est pas encore renseignée. */
export function Value({ value, href, className = '' }: { value: string; href?: string; className?: string }) {
  if (isPlaceholder(value)) return <Placeholder className={className} />
  return href ? <a href={href} className={`underline-offset-2 hover:underline ${className}`}>{value}</a> : <span className={className}>{value}</span>
}

/**
 * Un ou plusieurs numéros de téléphone (séparés par « / » ou « , » dans l'administration),
 * chacun cliquable pour appeler (ou ouvrir WhatsApp avec whatsapp) ; « [À compléter] » s'il n'y en a pas encore.
 */
export function Phones({ value, whatsapp = false, className = '' }: { value: string; whatsapp?: boolean; className?: string }) {
  if (isPlaceholder(value)) return <Placeholder className={className} />
  const numbers = value.split(/[\/,]/).map((n) => n.trim()).filter(Boolean)
  return (
    <span className={`inline-flex flex-col ${className}`}>
      {numbers.map((n) => (
        <a key={n} href={whatsapp ? `https://wa.me/${n.replace(/\D/g, '')}` : `tel:${n.replace(/[^\d+]/g, '')}`} {...(whatsapp ? { target: '_blank', rel: 'noopener' } : {})} className="whitespace-nowrap underline-offset-2 hover:underline">{n}</a>
      ))}
    </span>
  )
}
