/**
 * Montant en toutes lettres, en français (orthographe traditionnelle).
 * Ex. : 125000 -> « cent vingt-cinq mille ».
 */
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
  'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante']

function below100(n: number): string {
  if (n < 20) return UNITS[n]
  if (n < 70) {
    const t = Math.floor(n / 10), u = n % 10
    if (u === 0) return TENS[t]
    return u === 1 ? `${TENS[t]} et un` : `${TENS[t]}-${UNITS[u]}`
  }
  if (n < 80) return n === 71 ? 'soixante et onze' : `soixante-${UNITS[n - 60]}`
  if (n === 80) return 'quatre-vingts'
  return `quatre-vingt-${UNITS[n - 80]}`
}

function below1000(n: number): string {
  const h = Math.floor(n / 100), r = n % 100
  if (h === 0) return below100(r)
  const head = h === 1 ? 'cent' : `${UNITS[h]} cent${r === 0 ? 's' : ''}`
  return r === 0 ? head : `${head} ${below100(r)}`
}

/** Les « s » de « quatre-vingts » et « cents » tombent devant « mille ». */
const beforeMille = (s: string) => s.replace(/quatre-vingts$/, 'quatre-vingt').replace(/cents$/, 'cent')

export function integerToWords(n: number): string {
  n = Math.floor(Math.abs(n))
  if (n === 0) return 'zéro'
  const parts: string[] = []
  const scales: Array<[number, string, string]> = [[1e9, 'milliard', 'milliards'], [1e6, 'million', 'millions']]
  for (const [value, one, many] of scales) {
    const q = Math.floor(n / value)
    if (q > 0) { parts.push(`${below1000(q)} ${q > 1 ? many : one}`); n %= value }
  }
  const thousands = Math.floor(n / 1000)
  if (thousands > 0) { parts.push(thousands === 1 ? 'mille' : `${beforeMille(below1000(thousands))} mille`); n %= 1000 }
  if (n > 0) parts.push(below1000(n))
  return parts.join(' ')
}

export function amountToWords(amount: number, currency = 'FCFA'): string {
  const whole = Math.floor(amount)
  const cents = Math.round((amount - whole) * 100)
  const label = currency === 'FCFA' ? 'francs CFA' : currency === 'EUR' ? (whole > 1 ? 'euros' : 'euro') : currency === 'USD' ? (whole > 1 ? 'dollars' : 'dollar') : currency
  let text = `${integerToWords(whole)} ${label}`
  if (cents > 0) text += ` et ${integerToWords(cents)} centime${cents > 1 ? 's' : ''}`
  // « un million de francs », « deux millions de francs »
  text = text.replace(/(millions?|milliards?) (francs|euros?|dollars?)/, '$1 de $2')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
