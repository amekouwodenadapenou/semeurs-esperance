/**
 * Couleurs de marque pour les contextes hors CSS (PDF des reçus, balise
 * theme-color). Ce sont les mêmes valeurs que les tokens de src/styles/app.css.
 */
export const brand = {
  forest: '#075B1B', // Vert Espérance
  forestDark: '#043D12',
  flame: '#FE6301', // Orange vif
  ink: '#222222', // noir doux
  inkSoft: '#555555',
  cream: '#F4F8F5',
  white: '#FFFFFF',
} as const

export function hexToRgb01(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
