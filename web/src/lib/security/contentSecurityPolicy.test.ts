import { describe, expect, it } from 'vitest'
import { buildContentSecurityPolicy } from './contentSecurityPolicy'

describe('buildContentSecurityPolicy', () => {
  it('allows eval only in development', () => {
    const development = buildContentSecurityPolicy(true, 'https://example.supabase.co')
    const production = buildContentSecurityPolicy(false, 'https://example.supabase.co')

    expect(development).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'")
    expect(production).toContain("script-src 'self' 'unsafe-inline'")
    expect(production).not.toContain("'unsafe-eval'")
  })

  it('solo permite imágenes de orígenes conocidos', () => {
    const imagenes = buildContentSecurityPolicy(false, 'https://example.supabase.co').split('; ').find(d => d.startsWith('img-src'))
    expect(imagenes).toBe("img-src 'self' blob: data: https://example.supabase.co https://images.unsplash.com")
  })
})
