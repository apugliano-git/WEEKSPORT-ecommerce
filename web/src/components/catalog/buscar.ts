const normalizar = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function coincide(nombre: string, busqueda: string): boolean {
  const texto = normalizar(nombre)
  return normalizar(busqueda).split(/\s+/).every(palabra => texto.includes(palabra))
}
