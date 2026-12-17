import { expect, it } from 'vitest'
import type { Producto } from '@/types'
import { datosProducto } from './datosEstructurados'

const producto: Producto = {
  id: 'p1', nombre: 'Calza', descripcion: null, categoria_id: 'c', imagenes: ['https://x/a.jpg'], activo: true, tipo_talle: 'estandar', created_at: '',
  variantes_stock: [
    { id: 'a', producto_id: 'p1', talle: 'S', color: 'Negro', cantidad: 0, precio: 100, visible_en_catalogo: true },
    { id: 'b', producto_id: 'p1', talle: 'M', color: 'Negro', cantidad: 2, precio: 300, visible_en_catalogo: true },
    { id: 'c', producto_id: 'p1', talle: 'L', color: 'Negro', cantidad: 1, precio: 200, visible_en_catalogo: true },
  ],
}
const leer = (p: Producto) => JSON.parse(datosProducto(p))

it('informa el rango de precios que se puede comprar', () => {
  expect(leer(producto).offers).toMatchObject({ lowPrice: 200, highPrice: 300, priceCurrency: 'ARS', availability: 'https://schema.org/InStock' })
})

it('usa el precio promocional, que es el que se cobra', () => {
  expect(leer({ ...producto, precio_promocional: 150 }).offers).toMatchObject({ lowPrice: 150, highPrice: 150 })
})

it('marca sin stock cuando no queda ninguna variante', () => {
  const agotado = { ...producto, variantes_stock: producto.variantes_stock!.map(v => ({ ...v, cantidad: 0 })) }
  expect(leer(agotado).offers).toMatchObject({ availability: 'https://schema.org/OutOfStock', lowPrice: 100 })
})

it('no permite cerrar la etiqueta script desde un nombre o una descripción', () => {
  expect(datosProducto({ ...producto, nombre: '</script><script>alert(1)</script>' })).not.toContain('<')
})
