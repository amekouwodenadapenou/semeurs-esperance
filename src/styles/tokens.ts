/**
 * Couleurs de marque pour les contextes hors CSS (PDF des reçus, balise
 * theme-color). Ce sont les mêmes valeurs que les tokens de src/styles/app.css.
 */
export const brand = {
  forest: '#228B22',
  forestDark: '#1A6B1A',
  flame: '#F45500',
  gold: '#D4AF37',
  seed: '#C9A04F',
  ink: '#1E292B',
  inkSoft: '#44524F',
  cream: '#F0EFEB',
  aqua: '#1F8A8A',
} as const

export function hexToRgb01(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
