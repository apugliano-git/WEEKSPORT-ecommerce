'use client'

import React, { createContext, useCallback, useContext, useState, useEffect, useRef, ReactNode } from 'react'
import { CartItem, Producto, VarianteStock } from '@/types'
import { parseStoredCart } from '@/lib/security/cart'
import { actualizarCarrito, type VarianteVigente } from '@/lib/tienda/carrito'
import { cartItemSubtotal } from '@/utils/cartPricing'

interface CartContextType {
  cart: CartItem[];
  isLoaded: boolean;
  /** Cambios de precio o stock detectados desde que se armó el carrito. */
  avisos: string[];
  addItem: (producto: Producto, variante: VarianteStock, cantidad?: number) => void;
  removeItem: (variante_id: string) => void;
  updateQuantity: (variante_id: string, cantidad: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [avisos, setAvisos] = useState<string[]>([])
  const cartRef = useRef(cart)
  useEffect(() => { cartRef.current = cart }, [cart])

  const ponerAlDia = useCallback(async () => {
    const ids = cartRef.current.map(item => item.variante_id)
    if (ids.length === 0) return
    try {
      const respuesta = await fetch(`/api/tienda/carrito?ids=${ids.join(',')}`)
      if (!respuesta.ok) return
      const resultado = actualizarCarrito(cartRef.current, ids, await respuesta.json() as VarianteVigente[])
      setCart(resultado.cart)
      if (resultado.avisos.length > 0) setAvisos(resultado.avisos)
    } catch {
      // Sin conexión se conserva lo guardado: el comercio confirma el pedido por WhatsApp.
    }
  }, [])

  useEffect(() => {
    // localStorage is unavailable during SSR, so hydration must happen after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCart(parseStoredCart(window.localStorage.getItem('weeksport_cart')))
    setIsLoaded(true)
  }, [])

  // Al abrir el carrito se consultan precio y stock actuales
  useEffect(() => {
    if (isDrawerOpen && isLoaded) void ponerAlDia()
  }, [isDrawerOpen, isLoaded, ponerAlDia])

  // Guardar en localStorage cada vez que el carrito cambia
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('weeksport_cart', JSON.stringify(cart))
    }
  }, [cart, isLoaded])

  const addItem = (producto: Producto, variante: VarianteStock, cantidad: number = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(item => item.variante_id === variante.id)
      if (existingItem) {
        return prevCart.map(item => 
          item.variante_id === variante.id 
            ? { ...item, cantidad: Math.min(item.cantidad + cantidad, variante.cantidad) } 
            : item
        )
      }
      // Sin las demás variantes: ocupaban casi todo lo guardado y quedaban viejas.
      return [...prevCart, { variante_id: variante.id, producto: { ...producto, variantes_stock: undefined }, variante, cantidad: Math.min(cantidad, variante.cantidad) }]
    })
    setIsDrawerOpen(true) // Open drawer automatically when item is added
  }

  const removeItem = (variante_id: string) => {
    setCart((prevCart) => prevCart.filter(item => item.variante_id !== variante_id))
  }

  const updateQuantity = (variante_id: string, cantidad: number) => {
    setCart((prevCart) => 
      prevCart.map(item => {
        if (item.variante_id === variante_id) {
          // Asegurar no exceder el stock disponible ni bajar de 1
          const newQuantity = Math.max(1, Math.min(cantidad, item.variante.cantidad))
          return { ...item, cantidad: newQuantity }
        }
        return item
      })
    )
  }

  const clearCart = () => setCart([])

  const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0)
  const totalPrice = cart.reduce((acc, item) => acc + cartItemSubtotal(item), 0)

  const openDrawer = () => setIsDrawerOpen(true)
  const closeDrawer = () => {
    setIsDrawerOpen(false)
    setAvisos([])
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoaded,
        avisos,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isDrawerOpen,
        openDrawer,
        closeDrawer
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart debe ser usado dentro de un CartProvider')
  }
  return context
}
