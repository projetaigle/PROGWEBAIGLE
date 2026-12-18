/**
 * Formate une date au format français, par exemple "14 décembre 2026".
 * Accepte un objet Date ou une chaîne ISO ("2026-12-14").
 */
export function formatDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Paris',
  }).format(date)
}
