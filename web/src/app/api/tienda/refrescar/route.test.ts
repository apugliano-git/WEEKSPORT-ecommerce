import { beforeEach, expect, it, vi } from 'vitest'
const { getUser, revalidateTag } = vi.hoisted(() => ({ getUser: vi.fn(), revalidateTag: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag }))
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: { getUser } }) }))
import { POST } from './route'
beforeEach(() => vi.clearAllMocks())
it.each([
  ['sin sesión', null],
  ['usuario común', { app_metadata: {}, user_metadata: { role: 'admin' } }],
])('rechaza a %s sin vencer la caché', async (_, user) => {
  getUser.mockResolvedValue({ data: { user } })
  expect((await POST()).status).toBe(401)
  expect(revalidateTag).not.toHaveBeenCalled()
})
it('el administrador vence la caché de la tienda al instante', async () => {
  getUser.mockResolvedValue({ data: { user: { app_metadata: { role: 'admin' } } } })
  expect((await POST()).status).toBe(200)
  expect(revalidateTag).toHaveBeenCalledWith('tienda', { expire: 0 })
})
