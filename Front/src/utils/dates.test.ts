import { describe, expect, it } from 'vitest'
import { addDays, formatDate, formatDateTime, formatDayMonth, formatShortDateTime } from './dates'

describe('formatDate', () => {
  it('formate une date ISO en français', () => {
    expect(formatDate('2026-12-14T12:00:00Z')).toBe('14 décembre 2026')
  })

  it('accepte un objet Date', () => {
    expect(formatDate(new Date('2026-06-01T12:00:00Z'))).toBe('1 juin 2026')
  })

  it('renvoie une chaîne vide pour une date invalide', () => {
    expect(formatDate('pas une date')).toBe('')
  })
})

describe('formatDateTime', () => {
  it("affiche l'heure de Paris", () => {
    expect(formatDateTime('2026-12-18T17:45:00Z')).toBe('18 décembre 2026 à 18:45')
  })
})

describe('addDays', () => {
  it('renvoie une date au format AAAA-MM-JJ', () => {
    expect(addDays(3)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('formatShortDateTime', () => {
  it("affiche le jour abrégé, la date et l'heure", () => {
    expect(formatShortDateTime('2026-12-19', '15:00')).toBe('sam. 19/12/2026 à 15h00')
  })
})

describe('formatDayMonth', () => {
  it('affiche le jour sur deux chiffres et le mois abrégé', () => {
    expect(formatDayMonth('2027-01-06')).toBe('06 jan.')
  })
})
