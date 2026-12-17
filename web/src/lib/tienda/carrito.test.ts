import { expect, it } from 'vitest'
import type { CartItem } from '@/types'
import { actualizarCarrito, type VarianteVigente } from './carrito'

const item = (id: string, cantidad: number, precio = 1000, promo: number | null = null): CartItem => ({
  variante_id: id, cantidad,
  producto: { id: `p-${id}`, nombre: `Producto ${id}`, descripcion: '', categoria_id: 'c', imagenes: [], activo: true, tipo_talle: 'unico', created_at: '', precio_promocional: promo },
  variante: { id, producto_id: `p-${id}`, talle: 'M', color: 'Negro', cantidad: 10, precio, visible_en_catalogo: true },
})
const vigente = (base: CartItem, cambios: Partial<CartItem['variante']> = {}, promo: number | null = null): VarianteVigente => ({
  producto: { ...base.producto, precio_promocional: promo }, variante: { ...base.variante, ...cambios },
})

it('no avisa nada si todo sigue igual', () => {
  const a = item('a', 2)
  expect(actualizarCarrito([a], ['a'], [vigente(a)])).toEqual({ cart: [a], avisos: [] })
})

it('actualiza el precio, incluida una promoción nueva, y avisa', () => {
  const a = item('a', 1); const b = item('b', 1)
  const { cart, avisos } = actualizarCarrito([a, b], ['a', 'b'], [vigente(a, { precio: 1500 }), vigente(b, {}, 800)])
  expect(cart[0].variante.precio).toBe(1500)
  expect(cart[1].producto.precio_promocional).toBe(800)
  expect(avisos).toHaveLength(2)
})

it('ajusta la cantidad al stock y quita lo que ya no se vende', () => {
  const a = item('a', 5); const b = item('b', 1); const c = item('c', 1)
  const { cart, avisos } = actualizarCarrito([a, b, c], ['a', 'b', 'c'], [vigente(a, { cantidad: 2 }), vigente(b, { cantidad: 0 })])
  expect(cart.map(i => [i.variante_id, i.cantidad])).toEqual([['a', 2]])
  expect(avisos).toHaveLength(3)
})

it('no toca artículos agregados mientras se consultaba', () => {
  const a = item('a', 1); const nuevo = item('nuevo', 1)
  expect(actualizarCarrito([a, nuevo], ['a'], [vigente(a)]).cart).toEqual([a, nuevo])
})
