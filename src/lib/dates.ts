/** 3e dimanche de décembre d'une année donnée (Assemblée générale annuelle). */
export function thirdSundayOfDecember(year: number): Date {
  const first = new Date(Date.UTC(year, 11, 1))
  const offset = (7 - first.getUTCDay()) % 7 // jours jusqu'au 1er dimanche
  return new Date(Date.UTC(year, 11, 1 + offset + 14))
}

/** Prochaine Assemblée générale annuelle à partir d'aujourd'hui. */
export function nextGeneralAssembly(from = new Date()): Date {
  const today = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const thisYear = thirdSundayOfDecember(from.getFullYear())
  return thisYear.getTime() >= today ? thisYear : thirdSundayOfDecember(from.getFullYear() + 1)
}

export function formatDateFr(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d)
}
