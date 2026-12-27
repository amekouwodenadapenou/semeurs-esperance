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

const WA_PATH = 'M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.42 9.42 0 0 1-1.44-5.03c0-5.2 4.24-9.44 9.44-9.44 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.24 9.45-9.44 9.45zm8.03-17.48A11.3 11.3 0 0 0 12.05.7C5.8.7.7 5.8.7 12.05c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.33 11.33 0 0 0 5.73 1.46c6.25 0 11.35-5.1 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02z'

/** Logo WhatsApp (pictogramme officiel simplifié). */
export function WhatsAppIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className} fill="currentColor"><path d={WA_PATH} /></svg>
  )
}

/** Lien WhatsApp (wa.me) pour un numéro écrit librement, ex. « +228 97 32 78 12 ». */
export const waLink = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`

/**
 * Un ou plusieurs numéros de téléphone (séparés par « / » ou « , » dans l'administration).
 * - par défaut : chaque numéro est cliquable pour appeler ;
 * - whatsapp : chaque numéro ouvre une discussion WhatsApp ;
 * - withWhatsApp : chaque numéro appelle, et une pastille WhatsApp à côté ouvre la discussion.
 * « [À compléter] » s'il n'y a pas encore de numéro.
 */
export function Phones({ value, whatsapp = false, withWhatsApp = false, className = '' }: { value: string; whatsapp?: boolean; withWhatsApp?: boolean; className?: string }) {
  if (isPlaceholder(value)) return <Placeholder className={className} />
  const numbers = value.split(/[\/,]/).map((n) => n.trim()).filter(Boolean)
  return (
    <span className={`inline-flex flex-col gap-1 ${className}`}>
      {numbers.map((n) => (
        <span key={n} className="inline-flex items-center gap-2">
          {whatsapp ? (
            <a href={waLink(n)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 whitespace-nowrap underline-offset-2 hover:underline">
              <WhatsAppIcon size={15} className="text-whatsapp" />{n}
            </a>
          ) : (
            <a href={`tel:${n.replace(/[^\d+]/g, '')}`} className="whitespace-nowrap underline-offset-2 hover:underline">{n}</a>
          )}
          {withWhatsApp && !whatsapp && (
            <a href={waLink(n)} target="_blank" rel="noopener" aria-label={`WhatsApp ${n}`} title="Écrire sur WhatsApp"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-whatsapp text-white transition-transform hover:scale-110">
              <WhatsAppIcon size={14} />
            </a>
          )}
        </span>
      ))}
    </span>
  )
}

/** Bouton WhatsApp flottant (premier numéro), présent sur toutes les pages publiques. */
export function WhatsAppFloat({ value, label }: { value: string; label: string }) {
  if (isPlaceholder(value)) return null
  const first = value.split(/[\/,]/)[0].trim()
  return (
    <a href={`${waLink(first)}?text=${encodeURIComponent("Bonjour Semeurs d'Espérance, ")}`} target="_blank" rel="noopener"
      aria-label={label} title={label}
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.45)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 sm:bottom-7 sm:right-7">
      <WhatsAppIcon size={30} />
    </a>
  )
}
