import { NextResponse } from 'next/server'
import { getVariantesVigentes } from '@/lib/tienda/catalogo'

const MAXIMO = 50

/** Precio y stock actuales de las variantes guardadas en un carrito. */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get('ids') ?? '').split(',').filter(Boolean)
  if (ids.length === 0 || ids.length > MAXIMO) {
    return NextResponse.json({ error: 'Cantidad de artículos inválida' }, { status: 400 })
  }
  try {
    return NextResponse.json(await getVariantesVigentes(ids))
  } catch {
    return NextResponse.json({ error: 'No se pudo consultar el catálogo' }, { status: 503 })
  }
}
