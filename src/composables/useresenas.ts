import resenasJson from '../data/resenas.json'
import type { Resena } from '../interfaces/resena.interface'

// Funciones de reseñas que usa el modal del juego (los datos salen de resenas.json)
const todas = resenasJson as Resena[]

export const useResenas = () => {
  // Solo las reseñas de un juego
  function resenasDe(juegoId: string): Resena[] {
    return todas.filter((r) => r.juegoId === juegoId)
  }

  // Promedio: se suman las estrellas y se divide entre cuántas reseñas hay
  function promedioDe(juegoId: string): number {
    const lista = resenasDe(juegoId)
    if (lista.length === 0) return 0

    let suma = 0
    for (const resena of lista) {
      suma = suma + resena.estrellas
    }
    return suma / lista.length
  }

  // 4.3 -> '★★★★☆' (se redondea para poder dibujar estrellas completas)
  function estrellas(cantidad: number): string {
    const llenas = Math.round(cantidad)
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas)
  }

  // '2026-10-12' -> '12 de octubre de 2026'
  function fechaCorta(fecha: string): string {
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  return {
    resenasDe,
    promedioDe,
    estrellas,
    fechaCorta,
  }
}