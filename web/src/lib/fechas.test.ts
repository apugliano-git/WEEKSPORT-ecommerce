import { expect, it } from 'vitest'
import { inicioDeMes } from './fechas'

it('corta el mes según la hora argentina, no la del servidor', () => {
  // 31/12 22:30 en Argentina ya es 1/1 en UTC
  expect(inicioDeMes(new Date('2027-01-01T01:30:00Z')).toISOString()).toBe('2026-12-01T03:00:00.000Z')
  expect(inicioDeMes(new Date('2027-01-01T03:00:00Z')).toISOString()).toBe('2027-01-01T03:00:00.000Z')
})
