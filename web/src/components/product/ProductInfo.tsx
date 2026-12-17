'use client'

import React, { useState } from 'react'
import { Producto } from '@/types'
import { useCart } from '@/context/CartContext'
import { ProductGallery } from './ProductGallery'

interface ProductInfoProps {
  producto: Producto
}

export function ProductInfo({ producto }: ProductInfoProps) {
  const { addItem } = useCart()
  const variantes = (producto.variantes_stock || []).filter(v => v.visible_en_catalogo)
  
  // Extract unique colores that exist in stock combinations
  const colores = Array.from(new Set(variantes.map(v => v.color))).filter(Boolean)
  
  // Initial selection
  const varianteInicial = variantes.find(v => v.cantidad > 0) || variantes[0]
  
  const [selectedColor, setSelectedColor] = useState<string>(varianteInicial?.color || '')
  const [selectedTalle, setSelectedTalle] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)

  const selectedVariante = variantes.find(
    v => v.talle === selectedTalle && v.color === selectedColor
  )
  
  const varianteDelColor = variantes.find(v => v.color === selectedColor)
  
  // Price (basado en la variante seleccionada o en el color seleccionado)
  const precioBase = selectedVariante?.precio || varianteDelColor?.precio || variantes[0]?.precio || 0;
  const precioPromo = producto.precio_promocional ?? null;

  // Determine button state
  const missingSelection = !selectedColor || !selectedTalle;
  const isOutOfStock = !missingSelection && (!selectedVariante || selectedVariante.cantidad === 0);
  const isDisabled = missingSelection || isOutOfStock;

  let buttonText = 'Agregar al carrito';
  if (missingSelection) {
    buttonText = !selectedColor ? 'Seleccioná un color' : 'Seleccioná un talle';
  } else if (isOutOfStock) {
    buttonText = 'Sin stock';
  }

  const handleAddToCart = () => {
    if (selectedVariante && selectedVariante.cantidad > 0) {
      addItem(producto, selectedVariante, quantity)
      // Reset quantity
      setQuantity(1)
    }
  }

  const handleIncrease = () => {
    if (selectedVariante && quantity < selectedVariante.cantidad) {
      setQuantity(q => q + 1)
    }
  }

  const handleDecrease = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr] gap-y-8 md:gap-y-12 md:gap-x-8 lg:gap-x-12 items-start text-white w-full">
      <div className="min-w-0 md:col-start-1 md:row-start-1">
        <ProductGallery imagenes={producto.imagenes} nombre={producto.nombre} />
      </div>

      <section aria-label="Información del producto" className="min-w-0 px-4 md:px-0 md:col-start-2 md:row-start-1 md:row-span-2">
      {/* Title & Badge */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-display font-medium text-white">
            {producto.nombre}
          </h1>
        </div>
        {producto.genero && (
          <div>
            <span className="inline-block px-3 py-1 bg-white/10 text-white/80 text-xs font-semibold rounded-full uppercase tracking-wider">
              {producto.genero}
            </span>
          </div>
        )}
      </div>

      {/* Price */}
      <div className="mt-4 md:mt-6">
        {precioPromo ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold uppercase tracking-widest px-2 py-0.5 ${producto.promocion_sin_precio_anterior ? 'text-white bg-[#1A1A2E] border border-[#F400A1] rounded-md' : 'text-[#F400A1]/80 bg-[#F400A1]/10 rounded-full'}`}>
                {producto.promocion_sin_precio_anterior ? 'Promoción' : 'Descuento'}
              </span>
            </div>
            <span className="text-3xl md:text-4xl font-bold font-display text-[#F400A1]">
              {precioPromo.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}
            </span>
            {!producto.promocion_sin_precio_anterior && <span className="text-base text-gray-500 line-through font-display">
              {precioBase.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' })}
            </span>}
          </div>
        ) : (
          <span className="text-3xl md:text-4xl font-bold font-display text-[#F400A1]">
            {precioBase ? precioBase.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' }) : '---'}
          </span>
        )}
      </div>

      {producto.descripcion && (
        <div className="mt-6">
          <h2 className="text-sm font-medium text-white/70 uppercase tracking-widest mb-3">
            Descripción
          </h2>
          <div className="text-white/80 font-sans text-base leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] max-w-full">
            {producto.descripcion}
          </div>
        </div>
      )}
      </section>

      <section aria-label="Opciones de compra" className="min-w-0 px-4 pb-6 md:p-0 md:col-start-1 md:row-start-2">
      {/* Selectors */}
      <div className="flex flex-col gap-6">
        
        {/* Color */}
        {colores.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="text-sm font-medium text-white/70 uppercase tracking-widest">Color</span>
            <div className="flex flex-wrap gap-2">
              {colores.map(color => {
                const isSelected = selectedColor === color
                const hasStockWithThisColor = variantes.some(v => v.color === color && v.cantidad > 0)
                
                return (
                  <button
                    key={color}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (selectedColor === color) return;
                      setSelectedColor(color)
                      setSelectedTalle('') // Resetear talle al cambiar color
                      setQuantity(1)
                    }}
                    className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                      isSelected 
                        ? 'border-[#F400A1] bg-[#F400A1]/10 text-white' 
                        : hasStockWithThisColor
                          ? 'border-white/20 hover:border-white/50 text-white/80'
                          : 'border-white/10 hover:border-white/30 text-white/55'
                    } ${!hasStockWithThisColor ? 'line-through' : ''}`}
                  >
                    {color}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Talle */}
        {selectedColor && (
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-white/70 uppercase tracking-widest">Talle</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {variantes
                .filter(v => v.color === selectedColor)
                .map(v => {
                  const talle = v.talle
                  const isSelected = selectedTalle === talle
                  const hasStock = v.cantidad > 0

                  return (
                    <button
                      key={talle}
                      aria-pressed={isSelected}
                      aria-label={hasStock ? `Talle ${talle}` : `Talle ${talle}, sin stock`}
                      onClick={() => {
                        setSelectedTalle(talle)
                        setQuantity(1)
                      }}
                      className={`w-12 h-12 flex items-center justify-center rounded-full border font-medium transition-all ${
                        isSelected
                          ? 'border-[#F400A1] bg-[#F400A1]/10 text-white'
                          : hasStock
                            ? 'border-white/20 hover:border-white/50 text-white/80'
                            : 'border-white/10 hover:border-white/30 text-white/55'
                      } ${!hasStock ? 'relative after:content-[""] after:absolute after:w-full after:h-[1px] after:bg-white/50 after:-rotate-45' : ''}`}
                    >
                      {talle}
                    </button>
                  )
                })}
            </div>
          </div>
        )}

        {/* Quantity */}
        <div className="flex flex-col gap-3">
          <span className="text-sm font-medium text-white/70 uppercase tracking-widest">Cantidad</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-white/20 rounded-full bg-[#1A1A20] px-2 py-1">
              <button 
                onClick={handleDecrease}
                aria-label="Reducir cantidad"
                disabled={quantity <= 1 || isDisabled}
                className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-50"
              >
                -
              </button>
              <span className="w-8 text-center font-medium">{quantity}</span>
              <button 
                onClick={handleIncrease}
                aria-label="Aumentar cantidad"
                disabled={isDisabled || (selectedVariante && quantity >= selectedVariante.cantidad)}
                className="w-8 h-8 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-50"
              >
                +
              </button>
            </div>
            {selectedVariante && selectedVariante.cantidad > 0 && selectedVariante.cantidad <= 5 && (
              <span className="text-xs text-orange-400 font-medium tracking-wide">
                ¡Últimas {selectedVariante.cantidad} unidades!
              </span>
            )}
          </div>
        </div>

      </div>

      {/* Botón Agregar */}
      <button
        onClick={handleAddToCart}
        disabled={isDisabled}
        className={`mt-8 w-full py-4 rounded-full font-bold text-base uppercase tracking-widest transition-all duration-300 ${
          isDisabled
            ? 'bg-white/10 text-white/40 cursor-not-allowed'
            : 'bg-[#F400A1] hover:bg-[#D4008B] hover:shadow-[0_0_20px_rgba(244,0,161,0.4)] text-white'
        }`}
      >
        {buttonText}
      </button>

      </section>
    </div>
  )
}
