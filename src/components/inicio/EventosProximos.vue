<script setup lang="ts">
// Panel "Próximos eventos" del inicio: una columna por cada fecha que tiene eventos
// (parecido a "Próximos lanzamientos" de Steam). Los eventos llegan por props desde HomeView.
import { computed } from 'vue'
import type { Evento } from '../../interfaces/evento.interface'
import { getGameById } from '../../data/games'

const props = defineProps<{
  eventos: Evento[]
  maxFechas?: number // cuántas columnas se ven (por defecto 4)
}>()

// Mismos colores y nombres que en FullCalendar.vue
const colores: Record<string, string> = {
  lanzamiento: '#66c0f4',
  oferta: '#5ba32b',
  torneo: '#d9534f',
  transmision: '#b36bff',
  actualizacion: '#f0ad4e',
}

const nombres: Record<string, string> = {
  lanzamiento: 'Lanzamiento',
  oferta: 'Oferta',
  torneo: 'Torneo',
  transmision: 'Transmisión',
  actualizacion: 'Actualización',
}

// Fecha de hoy como texto '2026-10-30' (igual que en usecalendario.ts) para compararla con eventos.json
const ahora = new Date()
const mes = String(ahora.getMonth() + 1).padStart(2, '0')
const dia = String(ahora.getDate()).padStart(2, '0')
const hoy = `${ahora.getFullYear()}-${mes}-${dia}`

// Cada columna es una fecha con sus eventos
interface Columna {
  fecha: string
  eventos: Evento[]
}

// computed: eventos que faltan por pasar, ordenados, y agrupados por fecha
const columnas = computed(() => {
  const futuros = props.eventos
    .filter((e) => e.fecha >= hoy)
    .sort((a, b) => (a.fecha + a.hora > b.fecha + b.hora ? 1 : -1))

  const lista: Columna[] = []
  for (const evento of futuros) {
    const existente = lista.find((c) => c.fecha === evento.fecha)
    if (existente) {
      existente.eventos.push(evento)
    } else {
      lista.push({ fecha: evento.fecha, eventos: [evento] })
    }
  }

  return lista.slice(0, props.maxFechas ?? 4)
})

// Portada del juego del evento (si el evento no tiene juego, queda un bloque de color)
function portada(evento: Evento) {
  return evento.juegoId ? getGameById(evento.juegoId)?.cover : undefined
}

// Si el evento tiene juego lleva al detalle; si no, al calendario
function destino(evento: Evento) {
  return evento.juegoId
    ? { name: 'juego', params: { gameId: evento.juegoId } }
    : { name: 'calendario' }
}

// "2026-10-30" -> "30 de octubre"  y  "viernes"
function diaMes(fecha: string): string {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })
}

function diaSemana(fecha: string): string {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', { weekday: 'long' })
}
</script>

<template>
  <section class="eventos">
    <div class="eventos__panel">
      <div class="eventos__top">
        <h2 class="eventos__title">Próximos eventos</h2>
        <RouterLink :to="{ name: 'calendario' }" class="eventos__ver">Ver calendario &rarr;</RouterLink>
      </div>

      <!-- Una columna por fecha -->
      <div v-if="columnas.length" class="eventos__grid">
        <div v-for="col in columnas" :key="col.fecha" class="eventos__col">
          <div class="eventos__fecha" :class="{ 'eventos__fecha--hoy': col.fecha === hoy }">
            <span class="eventos__semana">{{ diaSemana(col.fecha) }}</span>
            <span>{{ diaMes(col.fecha) }}</span>
          </div>

          <RouterLink v-for="e in col.eventos" :key="e.id" :to="destino(e)" class="evento">
            <img v-if="portada(e)" class="evento__img" :src="portada(e)" :alt="e.nombre" />
            <div v-else class="evento__img"></div>

            <span class="evento__tipo" :style="{ background: colores[e.tipo] }">{{ nombres[e.tipo] }}</span>

            <div class="evento__pie">
              <span class="evento__nombre">{{ e.nombre }}</span>
              <span class="evento__hora">{{ e.hora }} h</span>
            </div>

            <!-- Aparece al pasar el mouse por encima -->
            <div class="evento__hover">
              <p class="evento__hover-nombre">{{ e.nombre }}</p>
              <p class="evento__hover-texto">{{ e.descripcion }}</p>
              <span class="evento__hover-ver">{{ e.juegoId ? 'Ver juego →' : 'Ver calendario →' }}</span>
            </div>
          </RouterLink>
        </div>
      </div>

      <!-- Si ya no quedan eventos por venir -->
      <p v-else class="eventos__vacio">No hay eventos próximos por ahora.</p>
    </div>
  </section>
</template>

<style scoped>
.eventos {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 20px;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}

/* Panel con el fondo semitransparente, igual que el calendario */
.eventos__panel {
  padding: 20px;
  background: rgba(27, 40, 56, 0.55);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
}

.eventos__top {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 16px;
}

.eventos__title {
  margin: 0;
  color: #ffffff;
  font-size: 1.1rem;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.eventos__ver {
  color: #66c0f4;
  font-size: 0.9rem;
  text-decoration: none;
}

.eventos__ver:hover {
  color: #ffffff;
}

/* auto-fit: las columnas se acomodan solas según el ancho, sin media queries */
.eventos__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.eventos__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* Cabecera de cada fecha; la de hoy va resaltada como en Steam */
.eventos__fecha {
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
  background: #0f141c;
  color: #c7d5e0;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.eventos__fecha--hoy {
  background: #bfe0ff;
  color: #0f141c;
}

.eventos__semana {
  font-size: 0.7rem;
  font-weight: 400;
  opacity: 0.8;
}

/* Tarjeta de cada evento */
.evento {
  position: relative;
  display: block;
  height: 170px;
  border-radius: 4px;
  overflow: hidden;
  background: #2a475e;
  text-decoration: none;
}

.evento__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.25s ease;
}

.evento:hover .evento__img {
  transform: scale(1.05);
}

.evento__tipo {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 2px 8px;
  border-radius: 3px;
  color: #0f141c;
  font-size: 0.7rem;
  font-weight: 700;
}

.evento__pie {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  background: rgba(15, 20, 28, 0.92);
}

.evento__nombre {
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.25;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.evento__hora {
  color: #66c0f4;
  font-size: 0.75rem;
}

/* Capa que cubre la tarjeta al pasar el mouse (así nunca se sale de la pantalla) */
.evento__hover {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  box-sizing: border-box;
  background: rgba(15, 20, 28, 0.96);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.evento:hover .evento__hover {
  opacity: 1;
}

.evento__hover-nombre {
  margin: 0;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
}

.evento__hover-texto {
  margin: 0;
  flex: 1;
  overflow: hidden;
  color: #c7d5e0;
  font-size: 0.78rem;
  line-height: 1.4;
}

.evento__hover-ver {
  color: #66c0f4;
  font-size: 0.8rem;
  font-weight: 700;
}

.eventos__vacio {
  margin: 0;
  color: #8f98a0;
  font-size: 0.95rem;
}
</style>