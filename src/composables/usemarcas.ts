import type { Evento } from '../interfaces/evento.interface'
import type { Marca } from '../data/calendario'
import { useWishlist } from './usewishlist'
import { useBiblioteca } from './usebiblioteca'

// Dice si el juego de un evento está en tu lista de deseados o en tu biblioteca.
// Lo usan el calendario y el panel de próximos eventos.
export const useMarcas = () => {
  const { estaEnWishlist } = useWishlist()
  const { estaEnBiblioteca } = useBiblioteca()

  function marcaDe(evento: Evento): Marca {
    if (!evento.juegoId) return ''
    if (estaEnWishlist(evento.juegoId)) return 'deseado'
    if (estaEnBiblioteca(evento.juegoId)) return 'biblioteca'
    return ''
  }

  return {
    marcaDe,
  }
}