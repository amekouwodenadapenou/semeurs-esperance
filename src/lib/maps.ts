import { isPlaceholder } from '~/i18n'

/**
 * Liens d'itinéraire vers le siège (Google Maps et Waze).
 * Si des coordonnées GPS précises sont saisies dans l'administration (« 6.1725, 1.2314 »),
 * elles sont utilisées ; sinon on cherche l'adresse / le point de repère.
 */
export function mapLinks(contact: { mapQuery: string; gps: string }) {
  const gps = isPlaceholder(contact.gps) ? '' : contact.gps.replace(/\s/g, '')
  const coords = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(gps) ? gps : ''
  const q = encodeURIComponent(coords || contact.mapQuery)
  return {
    google: coords
      ? `https://www.google.com/maps/dir/?api=1&destination=${coords}`
      : `https://www.google.com/maps/search/?api=1&query=${q}`,
    waze: coords ? `https://waze.com/ul?ll=${coords}&navigate=yes` : `https://waze.com/ul?q=${q}&navigate=yes`,
    embed: `https://www.google.com/maps?q=${q}&z=16&output=embed`,
  }
}
