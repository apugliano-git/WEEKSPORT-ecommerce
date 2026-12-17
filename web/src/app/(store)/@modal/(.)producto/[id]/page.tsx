import { notFound } from 'next/navigation'
import { ProductModal } from '@/components/product/ProductModal'
import { getProducto, getSimilares } from '@/lib/tienda/catalogo'

export const revalidate = 300

// Ninguna se arma al compilar: cada una se genera en su primera visita y queda en caché.
export function generateStaticParams() {
  return []
}

export default async function InterceptedProductPage({ params }: { params: Promise<{ id: string }> }) {
  const producto = await getProducto((await params).id)
  if (!producto) notFound()

  return <ProductModal producto={producto} similares={await getSimilares(producto)} />
}
