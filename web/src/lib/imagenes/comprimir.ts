const LADO_MAXIMO = 2000
const CALIDAD = 0.82
const COMPRIMIBLES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

export function medidasReducidas(ancho: number, alto: number, ladoMaximo: number) {
  const escala = Math.min(1, ladoMaximo / Math.max(ancho, alto))
  return { ancho: Math.round(ancho * escala), alto: Math.round(alto * escala) }
}

/**
 * Achica una foto en el navegador antes de subirla. Nunca falla: si no puede
 * mejorarla devuelve el archivo original.
 */
export async function comprimirImagen(archivo: File): Promise<File> {
  if (!COMPRIMIBLES.includes(archivo.type)) return archivo
  try {
    const bitmap = await createImageBitmap(archivo)
    const { ancho, alto } = medidasReducidas(bitmap.width, bitmap.height, LADO_MAXIMO)
    const canvas = document.createElement('canvas')
    canvas.width = ancho
    canvas.height = alto
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, ancho, alto)
    bitmap.close()

    const exportar = (tipo: string) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, tipo, CALIDAD))
    let blob = await exportar('image/webp')
    // Safari no genera WebP y devuelve PNG, que para fotos pesa más.
    if (blob?.type !== 'image/webp' && archivo.type === 'image/jpeg') blob = await exportar('image/jpeg')

    if (!blob || blob.size >= archivo.size) return archivo
    return new File([blob], archivo.name, { type: blob.type })
  } catch {
    return archivo
  }
}
