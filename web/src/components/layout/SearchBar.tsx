'use client'

import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useSearch } from '@/context/SearchContext'

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useSearch()
  const [isMobileExpanded, setIsMobileExpanded] = useState(false)
  const router = useRouter()
  const enPortada = usePathname() === '/'

  const irAResultados = () => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })

  const handleChange = (valor: string) => {
    // Los resultados están debajo del banner: bajar al empezar a escribir.
    if (enPortada && !searchQuery.trim() && valor.trim()) irAResultados()
    setSearchQuery(valor)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsMobileExpanded(false)
    if (enPortada) irAResultados()
    else router.push('/#catalogo')
  }

  return (
    <>
      {/* Mobile Icon */}
      <button 
        className="sm:hidden p-2 text-white hover:text-[#F400A1] transition-colors focus:outline-none"
        onClick={() => setIsMobileExpanded(!isMobileExpanded)}
        aria-label="Buscar productos"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>

      {/* Desktop Bar */}
      <form role="search" onSubmit={handleSubmit} className="hidden sm:flex relative w-full sm:w-64 lg:w-80">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="gray" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>
        <input
          id="search-productos-desktop"
          name="search"
          type="text"
          value={searchQuery}
          onChange={(e) => handleChange(e.target.value)}
          enterKeyHint="search"
          aria-label="Buscar productos"
          placeholder="Buscar productos..."
          className="w-full bg-[#1A1A20] text-white border border-white/10 rounded-full py-2 pl-12 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-[#F400A1] focus:border-[#F400A1] transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
            aria-label="Limpiar búsqueda"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </form>

      {/* Mobile Expanded Bar */}
      {isMobileExpanded && (
        <div className="absolute top-16 left-0 w-full bg-[#0F0F12] border-b border-white/5 p-4 sm:hidden shadow-xl">
          <form role="search" onSubmit={handleSubmit} className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="gray" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>
            <input
              id="search-productos-mobile"
              name="search"
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => handleChange(e.target.value)}
          enterKeyHint="search"
          aria-label="Buscar productos"
              placeholder="Buscar productos..."
              className="w-full bg-[#1A1A20] text-white border border-white/10 rounded-full py-2.5 pl-12 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-[#F400A1] focus:border-[#F400A1] transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                aria-label="Limpiar búsqueda"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsMobileExpanded(false)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                aria-label="Cerrar buscador"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </form>
        </div>
      )}
    </>
  )
}
