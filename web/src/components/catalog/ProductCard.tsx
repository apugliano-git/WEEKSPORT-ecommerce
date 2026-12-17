import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { ProductoTarjeta } from '@/types'

interface ProductCardProps {
  producto: ProductoTarjeta;
}

export function ProductCard({ producto }: ProductCardProps) {
  const precioBase = producto.precio;
  const precioPromo = producto.precio_promocional ?? null;

  return (
    <Link href={`/producto/${producto.id}`} className={`flex flex-col bg-[#1A1A20] rounded-2xl overflow-hidden border group hover:-translate-y-1 transition-all duration-300 ease-out text-left w-full ${producto.en_oferta
      ? 'border-[#F400A1]/60 shadow-[0_0_20px_rgba(244,0,161,0.12)] hover:border-[#F400A1] hover:shadow-[0_0_28px_rgba(244,0,161,0.24)]'
      : 'border-white/5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_20px_40px_-15px_rgba(255,92,0,0.15)] hover:border-white/10'}`}>
      {/* Imagen */}
      <div className="relative aspect-square bg-[#0F0F12] overflow-hidden w-full">
        {producto.imagen ? (
          <Image
            src={producto.imagen}
            alt={producto.nombre}
            fill
            sizes="(min-width: 1280px) 290px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-gray-500 text-xs">Sin imagen</div>
        )}
        
        {/* Badge Promoción */}
        {precioPromo && (
          <div className={`absolute top-2 left-2 text-white text-[9px] uppercase tracking-widest font-extrabold px-2 py-1 ${producto.promocion_sin_precio_anterior ? 'bg-[#1A1A2E] border border-[#F400A1] rounded-md' : 'bg-[#F400A1] rounded-full shadow-lg shadow-[#F400A1]/40'}`}>
            {producto.promocion_sin_precio_anterior ? 'Promoción' : 'Descuento'}
          </div>
        )}

      </div>

      {/* Contenido */}
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-sm font-medium font-display text-white truncate group-hover:text-[#F400A1] transition-colors">
          {producto.nombre}
        </h3>
        <div className="mt-1 flex items-end justify-between gap-2">
          {producto.en_oferta ? (
            <span className="block w-full mt-2 pt-2 pb-1 border-t border-[#F400A1]/25 text-center font-display text-2xl sm:text-3xl font-black italic uppercase tracking-[0.12em] text-[#F400A1] [text-shadow:0_0_16px_rgba(244,0,161,0.25)]">Oferta</span>
          ) : precioPromo ? (
            <div className="flex flex-col gap-0.5">
              <span className="text-base font-bold font-display text-[#FF2BB0]">
                {precioPromo.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}
              </span>
              {!producto.promocion_sin_precio_anterior && <span className="text-xs text-gray-400 line-through leading-none">
                {precioBase.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}
              </span>}
            </div>
          ) : (
            <span className="text-base font-bold font-display text-[#FF2BB0]">
              {producto.variosPrecios && <span className="text-xs font-medium text-gray-400">Desde </span>}
              {precioBase 
                ? precioBase.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' }) 
                : '---'}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
