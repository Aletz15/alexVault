import { ref } from 'vue'

// Modal del juego (video + ficha).
// La variable está FUERA de la función a propósito, igual que en useSesion:
// así el mosaico, las cards y App.vue comparten el mismo modal.
// Guardamos el id del juego que se está viendo (null = modal cerrado).
const juegoModalId = ref<string | null>(null)

export const useModalJuego = () => {
  // Se llama desde el mosaico (o las cards) al hacer clic en un juego o en "Ver más"
  function abrirModalJuego(gameId: string) {
    juegoModalId.value = gameId
  }

  function cerrarModalJuego() {
    juegoModalId.value = null
  }

  return {
    juegoModalId,
    abrirModalJuego,
    cerrarModalJuego,
  }
}