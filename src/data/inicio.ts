import { getGameById } from './games'
import { categories } from './categories'

// Datos de la página de inicio (así HomeView.vue solo se encarga de mostrarlos)
// Convierte una lista de ids en la lista de juegos, en el mismo orden
const porIds = (ids: string[]) => ids.map((id) => getGameById(id)!)

// Carrusel de Destacados
export const juegosDestacados = porIds([
  'persona-4-revival',
  'dbd',
  'zelda-botw',
  'persona-5-royal',
])

// Las dos cards chicas del panel de Novedades (las grandes son proximosLanzamientos)
export const novedadesDestacadas = porIds(['wind-waker', 'persona-3-reload'])

// Qué juegos se ven en el panel de cada categoría
const juegosPorCategoria: Record<string, string[]> = {
  terror: ['dbd', 're', 'phasmo', 'backrooms'],
  aventura: ['wind-waker', 'zelda-botw', 'ocarina-of-time', 'ocarina-of-time-remake'],
  jrpg: ['persona-3-reload', 'persona-4-golden', 'persona-5-royal', 'persona-4-revival'],
}

export const paneles = categories.map((cat) => ({
  id: cat.id,
  title: cat.title,
  games: porIds(juegosPorCategoria[cat.id] ?? []),
}))