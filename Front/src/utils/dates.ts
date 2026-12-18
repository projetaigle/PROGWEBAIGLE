// Fuseau horaire du club (exigence du sujet : « fuseau horaire clairement défini »)
export const CLUB_TIMEZONE = 'Europe/Paris'

// "2026-12-14" seul serait lu comme minuit UTC : on le place à midi pour éviter
// qu'il bascule sur la veille selon le fuseau de l'ordinateur.
function parse(value: Date | string): Date {
  if (value instanceof Date) return value
  return new Date(value.length === 10 ? `${value}T12:00:00` : value)
}

/**
 * Formate une date au format français, par exemple "14 décembre 2026".
 * Accepte un objet Date ou une chaîne ISO ("2026-12-14").
 */
export function formatDate(value: Date | string): string {
  const date = parse(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: CLUB_TIMEZONE,
  }).format(date)
}

// "2026-12-18T17:45:00.000Z" -> "18 décembre 2026 à 18:45" (heure de Paris)
export function formatDateTime(value: Date | string): string {
  const date = parse(value)
  if (Number.isNaN(date.getTime())) return ''
  const time = date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: CLUB_TIMEZONE,
  })
  return `${formatDate(date)} à ${time}`
}

// "2026-11-15" -> "samedi 15 novembre"
export function formatLongDate(value: Date | string): string {
  return parse(value).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: CLUB_TIMEZONE,
  })
}

// Date ISO -> "il y a 5 minutes", "il y a 3 heures", "il y a 2 jours"
export function formatRelative(value: Date | string): string {
  const minutes = Math.round((Date.now() - parse(value).getTime()) / 60000)
  const rtf = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' })
  if (minutes < 60) return rtf.format(-Math.max(minutes, 1), 'minute')
  if (minutes < 60 * 24) return rtf.format(-Math.round(minutes / 60), 'hour')
  return rtf.format(-Math.round(minutes / (60 * 24)), 'day')
}

// Date au format "AAAA-MM-JJ" (heure locale)
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

// Date dans n jours (n négatif = dans le passé), utile pour les données fictives
export function addDays(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return toISODate(d)
}

// Abréviations utilisées par la maquette (Intl donnerait "janv." au lieu de "jan.")
const SHORT_DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.']
const SHORT_MONTHS = [
  'jan.',
  'fév.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
]

// ("2026-12-19", "15:00") -> "sam. 19/12/2026 à 15h00"
export function formatShortDateTime(isoDate: string, time: string): string {
  const date = parse(isoDate)
  const [y, m, d] = isoDate.split('-')
  return `${SHORT_DAYS[date.getDay()]} ${d}/${m}/${y} à ${time.replace(':', 'h')}`
}

// "2027-01-06" -> "06 jan."
export function formatDayMonth(isoDate: string): string {
  const [, m, d] = isoDate.split('-')
  return `${d} ${SHORT_MONTHS[Number(m) - 1]}`
}
