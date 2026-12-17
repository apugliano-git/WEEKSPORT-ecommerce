import { deterministicProductOrder } from '@/lib/catalog/relatedProducts'
import type { ProductoTarjeta } from '@/types'

export type { ProductoTarjeta }

/** Fila mínima que se pide a la base para armar el catálogo. */
export interface ProductoCatalogo {
  id: string
  nombre: string
  categoria_id: string
  genero?: string | null
  imagenes: string[] | null
  precio_promocional: number | null
  promocion_sin_precio_anterior: boolean
  en_oferta: boolean
  variantes_stock: { precio: number; cantidad: number; visible_en_catalogo: boolean }[]
}

/** Reduce cada producto a lo que muestra su tarjeta y descarta los que no se pueden comprar. */
export function toTarjetas(productos: ProductoCatalogo[]): ProductoTarjeta[] {
  return productos.flatMap(producto => {
    const precios = producto.variantes_stock
      .filter(variante => variante.visible_en_catalogo && variante.cantidad > 0)
      .map(variante => variante.precio)
    if (precios.length === 0) return []
    const precio = Math.min(...precios)
    return [{
      id: producto.id,
      nombre: producto.nombre,
      categoria_id: producto.categoria_id,
      genero: producto.genero ?? null,
      imagen: producto.imagenes?.[0] || null,
      precio,
      variosPrecios: precios.some(otro => otro !== precio),
      precio_promocional: producto.precio_promocional,
      promocion_sin_precio_anterior: producto.promocion_sin_precio_anterior,
      en_oferta: producto.en_oferta,
    }]
  })
}

/** Misma categoría y género primero; después mismo género; después cualquiera. */
export function elegirSimilares(
  tarjetas: ProductoTarjeta[],
  actual: { id: string; categoria_id: string; genero?: string | null },
  cantidad = 4,
): ProductoTarjeta[] {
  const cercania = (tarjeta: ProductoTarjeta) => {
    if (!actual.genero || tarjeta.genero !== actual.genero) return 2
    return tarjeta.categoria_id === actual.categoria_id ? 0 : 1
  }
  return deterministicProductOrder(tarjetas.filter(tarjeta => tarjeta.id !== actual.id), actual.id)
    .sort((a, b) => cercania(a) - cercania(b))
    .slice(0, cantidad)
}

const TALLES_LETRA = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', '5XL']

function posicionTalle(talle: string): number {
  if (/^\d+(\/\d+|\+)?$/.test(talle)) return parseInt(talle, 10)
  const letra = TALLES_LETRA.indexOf(talle.toUpperCase())
  return letra === -1 ? 2000 : 1000 + letra
}

/** La base no garantiza orden: cambia cada vez que se edita una variante. */
export function ordenarPorTalle<T extends { talle: string }>(variantes: T[]): T[] {
  return [...variantes].sort((a, b) =>
    posicionTalle(a.talle) - posicionTalle(b.talle) || a.talle.localeCompare(b.talle))
}
