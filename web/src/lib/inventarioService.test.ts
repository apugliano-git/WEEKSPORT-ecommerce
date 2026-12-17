import { beforeEach, describe, expect, it, vi } from 'vitest'

const { maybeSingle, eq, from } = vi.hoisted(() => {
  const maybeSingle = vi.fn()
  const eq = vi.fn()
  const consulta = { eq, select: () => ({ maybeSingle }) }
  eq.mockReturnValue(consulta)
  return { maybeSingle, eq, from: vi.fn(() => ({ update: () => consulta })) }
})

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ from }),
}))
vi.mock('@/lib/tienda/avisar', () => ({ avisarCambioTienda: vi.fn() }))

import { actualizarStockVariante } from './inventarioService'

describe('actualizarStockVariante', () => {
  beforeEach(() => {
    from.mockClear()
    eq.mockClear()
  })

  it('no pisa una venta hecha con la pantalla abierta', async () => {
    maybeSingle.mockResolvedValue({ data: null, error: null })

    const result = await actualizarStockVariante('v1', 4, 6)

    expect(eq).toHaveBeenCalledWith('cantidad', 6)
    expect(result.status).toBe('error')
    expect(result.message).toContain('cambió')
  })

  it('guarda cuando el stock sigue siendo el que se veía', async () => {
    maybeSingle.mockResolvedValue({ data: { id: 'v1', cantidad: 4 }, error: null })
    expect((await actualizarStockVariante('v1', 4, 6)).status).toBe('success')
  })

  it.each([-1, 1.5, Number.NaN])('rechaza %s sin consultar la base', async stock => {
    expect((await actualizarStockVariante('v1', stock, 6)).status).toBe('error')
    expect(from).not.toHaveBeenCalled()
  })
})
