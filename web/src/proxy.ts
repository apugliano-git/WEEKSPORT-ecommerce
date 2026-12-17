import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  // Llama al helper para gestionar el refresco de cookies y la redirección
  return await updateSession(request)
}

// Solo el panel usa sesión: la tienda pública no necesita pasar por acá.
export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
