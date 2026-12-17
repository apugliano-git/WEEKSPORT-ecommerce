import type { Producto } from '@/types'
import { URL_SITIO } from '@/lib/sitio'

/** Ficha para buscadores (schema.org), lista para insertar en un <script>. */
export function datosProducto(producto: Producto): string {
  const variantes = producto.variantes_stock ?? []
  const conStock = variantes.filter(variante => variante.cantidad > 0)
  const precios = producto.precio_promocional
    ? [producto.precio_promocional]
    : (conStock.length > 0 ? conStock : variantes).map(variante => variante.precio)

  const datos = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: producto.nombre,
    description: producto.descripcion || undefined,
    image: producto.imagenes,
    brand: { '@type': 'Brand', name: 'WEEKSPORT' },
    offers: precios.length > 0 ? {
      '@type': 'AggregateOffer',
      url: `${URL_SITIO}/producto/${producto.id}`,
      priceCurrency: 'ARS',
      lowPrice: Math.min(...precios),
      highPrice: Math.max(...precios),
      offerCount: precios.length,
      availability: `https://schema.org/${conStock.length > 0 ? 'InStock' : 'OutOfStock'}`,
    } : undefined,
  }
  // Sin "<" el texto cargado en el panel no puede cerrar la etiqueta <script>.
  return JSON.stringify(datos).replace(/</g, '\\u003c')
}
