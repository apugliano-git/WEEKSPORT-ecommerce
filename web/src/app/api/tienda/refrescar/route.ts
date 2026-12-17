import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { isAdminUser } from '@/lib/security/auth'
import { ETIQUETA_TIENDA } from '@/lib/supabase/public'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!isAdminUser(user)) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  revalidateTag(ETIQUETA_TIENDA, { expire: 0 })
  return NextResponse.json({ status: 'ok' })
}
