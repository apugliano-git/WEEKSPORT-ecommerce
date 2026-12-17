import { cache } from 'react'
import { readQuery } from '@/lib/supabase/readQuery'
import { createPublicClient } from '@/lib/supabase/public'

export const getSiteConfig = cache(async () => {
  const supabase = createPublicClient()
  return readQuery('configuracion_sitio', () => supabase
    .from('configuracion_sitio')
    .select('*')
    .eq('id', 1)
    .maybeSingle().retry(false))
})
