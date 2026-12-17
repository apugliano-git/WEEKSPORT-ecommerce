import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductDetail } from '@/components/product/ProductDetail'
import { getProducto, getSimilares } from '@/lib/tienda/catalogo'
import { datosProducto } from '@/lib/tienda/datosEstructurados'

export const revalidate = 300

// Ninguna se arma al compilar: cada una se genera en su primera visita y queda en caché.
export function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const producto = await getProducto((await params).id)
  if (!producto) return {}

  const descripcion = producto.descripcion?.trim().replace(/\s+/g, ' ').slice(0, 160)
    || `${producto.nombre} en WEEKSPORT. Elegí talle y color, y coordiná tu pedido por WhatsApp.`
  const url = `/producto/${producto.id}`
  // Versión liviana: WhatsApp descarta las imágenes pesadas en la vista previa.
  const images = producto.imagenes[0]
    ? [{ url: `/_next/image?url=${encodeURIComponent(producto.imagenes[0])}&w=828&q=75`, alt: producto.nombre }]
    : ['/icon-512.png']
  return {
    title: producto.nombre,
    description: descripcion,
    alternates: { canonical: url },
    openGraph: { title: producto.nombre, description: descripcion, url, siteName: 'WEEKSPORT', locale: 'es_AR', type: 'website', images },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const producto = await getProducto((await params).id)
  if (!producto) notFound()

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datosProducto(producto) }} />
      <ProductDetail producto={producto} similares={await getSimilares(producto)} />
    </>
  )
}
