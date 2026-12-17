import type { CartItem, Producto, VarianteStock } from '@/types'
import { cartItemSubtotal } from '@/utils/cartPricing'

export interface VarianteVigente {
  producto: Producto
  variante: VarianteStock
}

/**
 * Pone al día precio y stock de los artículos guardados en el navegador.
 * Solo toca los consultados: el cliente pudo agregar otros mientras tanto.
 */
export function actualizarCarrito(cart: CartItem[], consultados: string[], vigentes: VarianteVigente[]) {
  const avisos: string[] = []
  const actualizado = cart.flatMap(item => {
    if (!consultados.includes(item.variante_id)) return [item]
    const nombre = `${item.producto.nombre} (${item.variante.talle}, ${item.variante.color})`
    const vigente = vigentes.find(({ variante }) => variante.id === item.variante_id)
    if (!vigente || vigente.variante.cantidad < 1) {
      avisos.push(`${nombre} ya no está disponible y lo quitamos.`)
      return []
    }
    const nuevo: CartItem = { ...item, ...vigente, cantidad: Math.min(item.cantidad, vigente.variante.cantidad) }
    if (nuevo.cantidad < item.cantidad) avisos.push(`Quedan solo ${nuevo.cantidad} de ${nombre}.`)
    if (cartItemSubtotal({ ...nuevo, cantidad: 1 }) !== cartItemSubtotal({ ...item, cantidad: 1 })) {
      avisos.push(`Cambió el precio de ${nombre}.`)
    }
    return [nuevo]
  })
  return { cart: actualizado, avisos }
}
