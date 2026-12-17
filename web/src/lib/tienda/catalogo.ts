import { cache } from 'react'
import { readQuery } from '@/lib/supabase/readQuery'
import { createPublicClient } from '@/lib/supabase/public'
import type { Producto } from '@/types'
import { elegirSimilares, ordenarPorTalle, toTarjetas, type ProductoCatalogo } from './tarjetas'

// Columnas explícitas: con "*" viajarían datos internos como el costo.
const COLUMNAS_TARJETA = 'id, nombre, categoria_id, genero, imagenes, precio_promocional, promocion_sin_precio_anterior, en_oferta, variantes_stock(precio, cantidad, visible_en_catalogo)'
const COLUMNAS_PRODUCTO = 'id, nombre, descripcion, categoria_id, imagenes, activo, genero, tipo_talle, precio_promocional, promocion_sin_precio_anterior, en_oferta, created_at, variantes_stock(id, producto_id, talle, color, cantidad, precio, visible_en_catalogo)'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export const getTarjetas = cache(async () => {
  const productos = await readQuery('productos', () => createPublicClient()
    .from('productos').select(COLUMNAS_TARJETA).eq('activo', true).retry(false))
  return toTarjetas((productos ?? []) as ProductoCatalogo[])
})

export const getCategorias = cache(async () => {
  const categorias = await readQuery('categorias', () => createPublicClient()
    .from('categorias').select('id, nombre, imagen_url').retry(false))
  return (categorias ?? []).map(categoria => ({
    id: categoria.id as string,
    name: categoria.nombre as string,
    imagen_url: categoria.imagen_url as string | undefined,
  }))
})

/** Devuelve null si el producto no existe; si la base falla, lanza un error. */
export const getProducto = cache(async (id: string): Promise<Producto | null> => {
  if (!UUID.test(id)) return null
  const producto = await readQuery('producto', () => createPublicClient()
    .from('productos').select(COLUMNAS_PRODUCTO).eq('id', id).eq('activo', true).maybeSingle().retry(false)) as Producto | null
  if (!producto) return null
  return {
    ...producto,
    variantes_stock: ordenarPorTalle((producto.variantes_stock ?? []).filter(variante => variante.visible_en_catalogo)),
  }
})

export async function getSimilares(producto: Producto) {
  return elegirSimilares(await getTarjetas(), producto)
}
