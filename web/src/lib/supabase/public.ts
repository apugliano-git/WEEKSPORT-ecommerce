import { createClient as createSupabaseClient } from '@supabase/supabase-js'

/** Etiqueta de todo lo que la tienda guarda en caché. Se vence al guardar cambios en el panel. */
export const ETIQUETA_TIENDA = 'tienda'

/**
 * Cliente de solo lectura para la tienda pública. No usa cookies, así las
 * páginas se pueden guardar en caché. Nunca usarlo para datos del panel.
 */
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 300, tags: [ETIQUETA_TIENDA] } }),
      },
    },
  )
}
