import { afterEach, expect, it, vi } from 'vitest'
import { comprimirImagen, medidasReducidas } from './comprimir'

afterEach(() => vi.unstubAllGlobals())

it('reduce al lado máximo sin deformar ni agrandar', () => {
  expect(medidasReducidas(4000, 3000, 2000)).toEqual({ ancho: 2000, alto: 1500 })
  expect(medidasReducidas(800, 1200, 2000)).toEqual({ ancho: 800, alto: 1200 })
})

function simularNavegador(salida: Blob | null) {
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 4000, height: 3000, close: () => {} })))
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ drawImage: () => {} }), toBlob: (cb: (b: Blob | null) => void) => cb(salida) }) })
}

it('devuelve WebP cuando pesa menos que el original', async () => {
  simularNavegador(new Blob(['chico'], { type: 'image/webp' }))
  const resultado = await comprimirImagen(new File(['x'.repeat(500)], 'foto.jpg', { type: 'image/jpeg' }))
  expect(resultado.type).toBe('image/webp')
  expect(resultado.size).toBe(5)
})

it('conserva el original si comprimir no ayuda o el navegador no puede', async () => {
  const original = new File(['x'], 'foto.jpg', { type: 'image/jpeg' })
  simularNavegador(new Blob(['mucho más pesado'], { type: 'image/webp' }))
  expect(await comprimirImagen(original)).toBe(original)
  simularNavegador(null)
  expect(await comprimirImagen(original)).toBe(original)
  vi.stubGlobal('createImageBitmap', vi.fn(async () => { throw new Error('formato desconocido') }))
  expect(await comprimirImagen(original)).toBe(original)
})

it('no toca archivos que no son fotos admitidas, para que los rechace la validación', async () => {
  const svg = new File(['<svg/>'], 'x.svg', { type: 'image/svg+xml' })
  expect(await comprimirImagen(svg)).toBe(svg)
})
