<script setup lang="ts">
// Columna derecha del calendario: los próximos eventos agrupados por fecha, al estilo de
// "Próximos lanzamientos" de Steam. Los eventos llegan por props (ya filtrados) desde CalendarioView.
import { computed } from 'vue'
import type { Evento } from '../interfaces/evento.interface'
import { getGameById } from '../data/games'
import { colores, nombres, simbolos, textosMarca, hoy, diaMes } from '../data/calendario.ts'
import { useMarcas } from '../composables/usemarcas.ts'

const props = defineProps<{
  eventos: Evento[]
  maxFechas?: number // cuántas fechas se ven (por defecto 3)
}>()

const { marcaDe } = useMarcas()

interface Grupo {
  fecha: string
  eventos: Evento[]
}

// computed: eventos que faltan por pasar, ordenados, y agrupados por fecha
const grupos = computed(() => {
  const futuros = props.eventos
    .filter((e) => e.fecha >= hoy)
    .sort((a, b) => (a.fecha + a.hora > b.fecha + b.hora ? 1 : -1))

  const lista: Grupo[] = []
  for (const evento of futuros) {
    const existente = lista.find((g) => g.fecha === evento.fecha)
    if (existente) {
      existente.eventos.push(evento)
    } else {
      lista.push({ fecha: evento.fecha, eventos: [evento] })
    }
  }

  return lista.slice(0, props.maxFechas ?? 3)
})

function portada(evento: Evento) {
  return evento.juegoId ? getGameById(evento.juegoId)?.cover : undefined
}

// Si el evento tiene juego lleva a su detalle (y desde ahí se vuelve al calendario)
function destino(evento: Evento) {
  return evento.juegoId
    ? { name: 'juegoDesdeCalendario', params: { gameId: evento.juegoId, calendario: 'calendario' } }
    : { name: 'calendario' }
}
</script>

<template>
  <section class="proximos">
    <h2 class="proximos__title">Próximos eventos</h2>

    <div v-for="grupo in grupos" :key="grupo.fecha" class="proximos__grupo">
      <div class="proximos__fecha">
        <span v-if="grupo.fecha === hoy" class="proximos__hoy">Hoy</span>
        {{ diaMes(grupo.fecha) }}
      </div>

      <RouterLink v-for="e in grupo.eventos" :key="e.id" :to="destino(e)" class="evento">
        <div class="evento__portada">
          <img v-if="portada(e)" class="evento__img" :src="portada(e)" :alt="e.nombre" />
          <div v-else class="evento__img"></div>
          <span class="evento__tipo" :style="{ background: colores[e.tipo] }">{{ nombres[e.tipo] }}</span>
        </div>
        <span class="evento__nombre">
          {{ e.nombre }}
          <span v-if="marcaDe(e)" class="evento__marca" :title="textosMarca[marcaDe(e)]">{{ simbolos[marcaDe(e)] }}</span>
        </span>
        <span class="evento__hora">{{ e.hora }} h</span>
      </RouterLink>
    </div>

    <p v-if="!grupos.length" class="proximos__vacio">No hay eventos próximos con estos filtros.</p>
  </section>
</template>

<style scoped>
.proximos {
  padding: 14px;
  background: rgba(22, 32, 45, 0.75);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
  font-family: Arial, sans-serif;
  text-align: left;
}

.proximos__title {
  margin: 0 0 12px;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.proximos__grupo {
  margin-bottom: 12px;
}

/* Barra oscura con la fecha, como en Steam */
.proximos__fecha {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: linear-gradient(90deg, #0e141b, rgba(14, 20, 27, 0.4));
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.proximos__hoy {
  padding: 1px 6px;
  border-radius: 2px;
  background: #66c0f4;
  color: #0f141c;
  font-size: 0.65rem;
}

.evento {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px;
  background: #101a25;
  text-decoration: none;
  transition: background 0.2s ease;
}

.evento + .evento {
  margin-top: 2px;
}

.evento:hover {
  background: #1b2838;
}

.evento__portada {
  position: relative;
}

.evento__img {
  width: 100%;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  display: block;
  border-radius: 2px;
  background: #1b2838;
}

.evento__tipo {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 6px;
  border-radius: 2px;
  color: #0f141c;
  font-size: 0.62rem;
  font-weight: 700;
  text-transform: uppercase;
}

.evento__nombre {
  margin-top: 4px;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.25;
}

.evento__marca {
  color: #beee11;
}

.evento__hora {
  color: #8f98a0;
  font-size: 0.78rem;
}

.proximos__vacio {
  margin: 0;
  color: #8f98a0;
  font-size: 0.85rem;
}
</style>