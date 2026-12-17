import { beforeEach, expect, it, vi } from 'vitest'
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }))
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ rpc }) }))
vi.mock('@/lib/tienda/avisar', () => ({ avisarCambioTienda: vi.fn() }))
import { actualizarPrecioColor, agregarColorAProducto } from './inventarioService'

beforeEach(() => rpc.mockReset().mockResolvedValue({ data: { status: 'success' }, error: null }))

it.each([0, -1, Number.NaN])('rechaza el precio %s sin escribir en la base', async precio => {
  expect((await actualizarPrecioColor('p', 'Negro', precio)).status).toBe('error')
  expect((await agregarColorAProducto('p', 'Negro', precio)).status).toBe('error')
  expect(rpc).not.toHaveBeenCalled()
})

it('guarda un precio válido', async () => {
  expect((await actualizarPrecioColor('p', 'Negro', 1500)).status).toBe('success')
  expect(rpc).toHaveBeenCalledOnce()
})
