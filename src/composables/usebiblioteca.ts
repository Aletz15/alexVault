import { ref } from 'vue'
import type { JuegoCarrito } from '../interfaces/carrito.interface'

// Biblioteca: juegos que el usuario ya compró.
// (fuera de la función, igual que en useCarrito, para que sea la misma en toda la app)
const biblioteca = ref<JuegoCarrito[]>([])

export const useBiblioteca = () => {
  // Biblioteca: se llama desde comprarCarrito. No repite un juego que ya está
  function agregarABiblioteca(juegos: JuegoCarrito[]) {
    for (const comprado of juegos) {
      const yaEsta = biblioteca.value.find((juego) => juego.gameId === comprado.gameId)
      if (!yaEsta) {
        biblioteca.value.push(comprado)
      }
    }
  }

  function estaEnBiblioteca(gameId: string): boolean {
    const encontrado = biblioteca.value.find((juego) => juego.gameId === gameId)
    return encontrado !== undefined
  }

  // Se usa al cerrar sesión
  function vaciarBiblioteca() {
    biblioteca.value = []
  }

  return {
    biblioteca,
    agregarABiblioteca,
    estaEnBiblioteca,
    vaciarBiblioteca,
  }
}