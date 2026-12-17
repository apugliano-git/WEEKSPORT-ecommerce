/**
 * Pide a la tienda pública que muestre los datos nuevos ya mismo. Si falla no
 * se pierde nada: la caché se renueva sola a los 5 minutos.
 */
export function avisarCambioTienda(): void {
  void Promise.resolve()
    .then(() => fetch('/api/tienda/refrescar', { method: 'POST', keepalive: true }))
    .catch(() => {})
}
