/** Argentina usa UTC-3 todo el año; el servidor corre en UTC. */
export const ZONA_HORARIA = 'America/Argentina/Buenos_Aires'

const anioMes = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit' })

export function inicioDeMes(ahora: Date): Date {
  return new Date(`${anioMes.format(ahora).slice(0, 7)}-01T00:00:00-03:00`)
}
