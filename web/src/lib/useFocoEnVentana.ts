import { useEffect, type RefObject } from 'react'

const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'

/** Lleva el foco a la ventana, lo mantiene adentro con Tab y lo devuelve al cerrar. */
export function useFocoEnVentana(ref: RefObject<HTMLElement | null>, abierta: boolean) {
  useEffect(() => {
    const ventana = ref.current
    if (!abierta || !ventana) return
    const anterior = document.activeElement
    if (!ventana.contains(anterior)) ventana.focus({ preventScroll: true })

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const visibles = [...ventana.querySelectorAll<HTMLElement>(ENFOCABLES)].filter(el => el.getClientRects().length > 0)
      const primero = visibles[0]
      const ultimo = visibles.at(-1)
      const actual = document.activeElement
      if (e.shiftKey && (actual === primero || actual === ventana)) {
        e.preventDefault()
        ultimo?.focus()
      } else if (!e.shiftKey && actual === ultimo) {
        e.preventDefault()
        primero?.focus()
      }
    }
    ventana.addEventListener('keydown', onKeyDown)
    return () => {
      ventana.removeEventListener('keydown', onKeyDown)
      if (anterior instanceof HTMLElement && anterior.isConnected) anterior.focus({ preventScroll: true })
    }
  }, [ref, abierta])
}
