import { ref } from 'vue'
import { useSesion } from './usesesion'

// Lista de deseados: solo guardamos los ids de los juegos (los datos salen de games.ts)
// (fuera de la función para que sea la misma lista en toda la app)
const wishlist = ref<string[]>([])

export const useWishlist = () => {
  const { usuarioActual, mensajeAuth, authAbierto } = useSesion()

  // Lista de deseados: el corazón agrega el juego, y si ya estaba lo quita
  function alternarWishlist(gameId: string) {
    // Sin sesión se abre la ventana de login con su propio aviso
    if (!usuarioActual.value) {
      mensajeAuth.value = 'Inicia sesión para guardar juegos en tu lista de deseados'
      authAbierto.value = true
      return
    }

    const yaEsta = wishlist.value.find((id) => id === gameId)
    if (yaEsta) {
      wishlist.value = wishlist.value.filter((id) => id !== gameId)
    } else {
      wishlist.value.push(gameId)
    }
  }

  function estaEnWishlist(gameId: string): boolean {
    const encontrado = wishlist.value.find((id) => id === gameId)
    return encontrado !== undefined
  }

  // NUEVO: solo quita el juego (no lo agrega si no estaba). Se usa al comprar:
  // un juego comprado ya no tiene sentido en la lista de deseados
  function quitarDeWishlist(gameId: string) {
    wishlist.value = wishlist.value.filter((id) => id !== gameId)
  }

  // Se usa al cerrar sesión
  function vaciarWishlist() {
    wishlist.value = []
  }

  return {
    wishlist,
    alternarWishlist,
    estaEnWishlist,
    quitarDeWishlist,
    vaciarWishlist,
  }
}