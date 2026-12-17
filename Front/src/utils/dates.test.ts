import { describe, expect, it } from 'vitest'
import { formatDate } from './dates'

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
