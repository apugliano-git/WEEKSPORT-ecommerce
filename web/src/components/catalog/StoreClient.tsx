'use client'

import React, { Suspense, useCallback, useEffect, useState } from 'react'
import type { ProductoTarjeta } from '@/types'
import { HeroBanner } from './HeroBanner'
import type { Slide } from './HeroBanner'
import { CategoryGrid } from './CategoryGrid'
import { CatalogClient } from './CatalogClient'

import { useSearchParams } from 'next/navigation'

interface StoreClientProps {
  productos: ProductoTarjeta[]
  categorias: { id: string; name: string; imagen_url?: string }[]
  config?: {
    hero_titulo?: string | null
    hero_subtitulo?: string | null
    hero_descripcion?: string | null
    hero_imagen_url?: string | null
    hero_imagen_url_mobile?: string | null
    hero_imagen_posicion_mobile?: number | null
    hero_imagen_posicion_y_desktop?: number | null
    hero_imagen_posicion_y_mobile?: number | null
    hero_slides?: Slide[] | null
  } | null
}

/** Aislado en su propio Suspense: leer la URL acá no impide que la portada se sirva ya armada. */
function LeerCategoriaDeUrl({ onChange }: { onChange: (categoria: string | null) => void }) {
  const categoria = useSearchParams().get('categoria')
  useEffect(() => onChange(categoria), [categoria, onChange])
  return null
}

export function StoreClient({ productos, categorias, config }: StoreClientProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)

  const elegirCategoria = useCallback((categoria: string | null) => {
    setActiveCategoryId(categoria)
    window.history.replaceState(null, '', categoria ? `/?categoria=${encodeURIComponent(categoria)}` : '/')
  }, [])

  return (
    <>
      <Suspense fallback={null}>
        <LeerCategoriaDeUrl onChange={setActiveCategoryId} />
      </Suspense>
      <HeroBanner 
        heroTitulo={config?.hero_titulo ?? undefined}
        heroSubtitulo={config?.hero_subtitulo ?? undefined}
        heroDescripcion={config?.hero_descripcion ?? undefined}
        heroImagenUrl={config?.hero_imagen_url ?? undefined}
        heroImagenUrlMobile={config?.hero_imagen_url_mobile ?? undefined}
        heroImagenPosicionMobile={config?.hero_imagen_posicion_mobile ?? undefined}
        heroImagenPosicionYDesktop={config?.hero_imagen_posicion_y_desktop ?? undefined}
        heroImagenPosicionYMobile={config?.hero_imagen_posicion_y_mobile ?? undefined}
        heroSlides={config?.hero_slides ?? undefined}
      />
      
      <section className="max-w-7xl w-full mx-auto self-center px-4 sm:px-6 lg:px-8 py-20 md:py-24 bg-[#0F0F12]">
        <div className="pb-24 md:pb-32">
          <CategoryGrid 
            categories={categorias}
            activeCategoryId={activeCategoryId}
            onSelectCategory={elegirCategoria}
          />
        </div>
        
        {/* El ID catalogo es clave para el smooth scroll */}
        <div id="catalogo" className="scroll-mt-24 pb-24 md:pb-32">
          <CatalogClient 
            productos={productos} 
            activeCategoryId={activeCategoryId} 
          />
        </div>
      </section>
    </>
  )
}
