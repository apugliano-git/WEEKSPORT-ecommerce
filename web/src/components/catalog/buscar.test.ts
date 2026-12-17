import { expect, it } from 'vitest'
import { coincide } from './buscar'
it('busca sin importar mayúsculas, acentos ni orden de palabras', () => {
  expect(coincide('Pantalón Náutico Negro', 'pantalon')).toBe(true)
  expect(coincide('Pantalón Náutico Negro', 'negro PANTALÓN')).toBe(true)
  expect(coincide('Pantalón Náutico Negro', '  ')).toBe(true)
  expect(coincide('Pantalón Náutico Negro', 'calza')).toBe(false)
})
