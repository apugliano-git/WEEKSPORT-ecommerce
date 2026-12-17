import type { MetadataRoute } from 'next'
import { URL_SITIO } from '@/lib/sitio'
import { getTarjetas } from '@/lib/tienda/catalogo'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const productos = await getTarjetas()
  return [
    { url: URL_SITIO, changeFrequency: 'daily', priority: 1 },
    ...productos.map(({ id }) => ({ url: `${URL_SITIO}/producto/${id}`, changeFrequency: 'weekly' as const })),
  ]
}
