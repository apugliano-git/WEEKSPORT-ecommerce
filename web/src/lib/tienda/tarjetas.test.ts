import { expect, it } from 'vitest'
import { elegirSimilares, ordenarPorTalle, toTarjetas, type ProductoCatalogo, type ProductoTarjeta } from './tarjetas'

const variante = (precio: number, cantidad = 1, visible_en_catalogo = true) => ({ precio, cantidad, visible_en_catalogo })
const producto = (id: string, variantes_stock: ProductoCatalogo['variantes_stock'], extra: Partial<ProductoCatalogo> = {}): ProductoCatalogo => ({
  id, nombre: id, categoria_id: 'cat', genero: 'Mujer', imagenes: [`${id}-1.jpg`, `${id}-2.jpg`],
  precio_promocional: null, promocion_sin_precio_anterior: false, en_oferta: false, variantes_stock, ...extra,
})

it('usa el menor precio que realmente se puede comprar', () => {
  const [tarjeta] = toTarjetas([producto('a', [variante(5000, 0), variante(9000), variante(7000), variante(6000, 3, false)])])
  expect(tarjeta.precio).toBe(7000)
  expect(tarjeta.variosPrecios).toBe(true)
})

it('no marca varios precios cuando la diferencia está en variantes agotadas', () => {
  const [tarjeta] = toTarjetas([producto('a', [variante(5000, 0), variante(9000), variante(9000)])])
  expect(tarjeta).toMatchObject({ precio: 9000, variosPrecios: false })
})

it('excluye productos sin stock visible y no manda variantes ni fotos de más', () => {
  const tarjetas = toTarjetas([producto('a', [variante(1, 0)]), producto('b', [variante(1, 1, false)]), producto('c', [variante(1)])])
  expect(tarjetas.map(t => t.id)).toEqual(['c'])
  expect(tarjetas[0].imagen).toBe('c-1.jpg')
  expect(tarjetas[0]).not.toHaveProperty('variantes_stock')
  expect(tarjetas[0]).not.toHaveProperty('imagenes')
})

it('elige similares por categoría y género, después por género y después el resto', () => {
  const t = (id: string, categoria_id: string, genero: string) => ({ id, categoria_id, genero }) as ProductoTarjeta
  const actual = { id: 'x', categoria_id: 'calzas', genero: 'Mujer' }
  const todas = [t('x', 'calzas', 'Mujer'), t('otro1', 'buzos', 'Hombre'), t('otro2', 'buzos', 'Hombre'), t('genero', 'tops', 'Mujer'), t('igual', 'calzas', 'Mujer')]
  const ids = elegirSimilares(todas, actual).map(p => p.id)
  expect(ids.slice(0, 2)).toEqual(['igual', 'genero'])
  expect(ids).toHaveLength(4)
  expect(ids).not.toContain('x')
})

it('ordena talles de niño, letras y contornos como los espera un cliente', () => {
  const orden = (talles: string[]) => ordenarPorTalle(talles.map(talle => ({ talle }))).map(v => v.talle)
  expect(orden(['10', 'S', '6', 'XS', '16', '8'])).toEqual(['6', '8', '10', '16', 'XS', 'S'])
  expect(orden(['3XL', 'M', 'XXL', 'XS', 'S'])).toEqual(['XS', 'S', 'M', 'XXL', '3XL'])
  expect(orden(['120+', '100/110', '85/90', '90/95'])).toEqual(['85/90', '90/95', '100/110', '120+'])
})
