<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import FullCalendar from '@fullcalendar/vue3'
import themePlugin from '@fullcalendar/vue3/themes/monarch'
import dayGridPlugin from '@fullcalendar/vue3/daygrid'
import timeGridPlugin from '@fullcalendar/vue3/timegrid'
import listPlugin from '@fullcalendar/vue3/list'
import interactionPlugin from '@fullcalendar/vue3/interaction'

import '@fullcalendar/vue3/skeleton.css'
import '@fullcalendar/vue3/themes/monarch/theme.css'
import '@fullcalendar/vue3/themes/monarch/palettes/purple.css'
// Nuestros colores van DESPUÉS de la paleta para que la sobrescriban
import './Calendario.css'

import type { Evento } from '../interfaces/evento.interface'
import { useCalendario } from '../composables/usecalendario'
import { useMarcas } from '../composables/usemarcas'
import { getGameById } from '../data/games'
import { colores, nombres, simbolos, textosMarca, hoy } from '../data/calendario'
import PrecioTag from './PrecioTag.vue'
import EventoCountdown from './EventoCountdown.vue' // NUEVO: la ventana del evento ahora es un componente

// Los eventos llegan por props desde CalendarioView (ya filtrados por tipo y por "mis juegos")
const props = defineProps<{
  eventos: Evento[]
}>()

const { marcaDe } = useMarcas()

// Para volver al mismo mes cuando regresas del detalle de un juego
const { fechaInicial, guardarFecha } = useCalendario()

// El evento al que le diste clic. Si tiene valor, se ve la ventana con sus datos
const eventoSeleccionado = ref<Evento | null>(null)

// El JSON trae fecha y hora separadas; FullCalendar las quiere juntas
// marca: ♥ / ◆ si el juego está en tu lista de deseados / biblioteca
// classNames: los eventos que ya pasaron se ven más tenues (la clase está en Calendario.css)
const events = computed(() =>
  props.eventos.map((e) => ({
    id: String(e.id),
    title: e.nombre,
    start: `${e.fecha}T${e.hora}`,
    // NUEVO: si el evento dura varios días, termina al final de su fecha de fin
    end: e.fechaFin > e.fecha ? `${e.fechaFin}T23:59` : undefined,
    color: colores[e.tipo],
    classNames: e.fechaFin < hoy ? ['evento-pasado'] : [],
    extendedProps: { marca: marcaDe(e) },
  })),
)

// Al dar clic en un evento se abre la ventana con el nombre completo y la descripción
function clickEvento(info: any) {
  eventoSeleccionado.value = props.eventos.find((e) => String(e.id) === info.event.id) ?? null
}

function cerrar() {
  eventoSeleccionado.value = null
}

// ----- Tarjeta que aparece al pasar el mouse sobre un evento (como en Steam) -----
// El contenedor sirve para calcular la posición de la tarjeta dentro del calendario
const contenedor = ref<HTMLElement | null>(null)
const eventoHover = ref<Evento | null>(null)
const posicion = ref({ left: 0, top: 0 })

// El juego del evento: de ahí salen portada, etiquetas y precio
const juegoHover = computed(() =>
  eventoHover.value?.juegoId ? getGameById(eventoHover.value.juegoId) : undefined,
)

function mostrarTarjeta(id: string, mouse: MouseEvent) {
  // En celular no hay mouse
  if (esCelular.value || !contenedor.value) return

  const evento = props.eventos.find((e) => String(e.id) === id)
  if (!evento) return

  const caja = (mouse.currentTarget as HTMLElement).getBoundingClientRect()
  const base = contenedor.value.getBoundingClientRect()
  const ancho = 300

  // NUEVO: la página se ve con zoom (html { zoom }). getBoundingClientRect da medidas ya escaladas
  // y la tarjeta se posiciona con medidas sin escalar; esta división las pone en la misma escala
  // (si no hay zoom, escala vale 1 y todo queda igual que antes)
  const escala = base.width / contenedor.value.offsetWidth || 1
  const anchoBase = contenedor.value.offsetWidth
  const altoBase = contenedor.value.offsetHeight

  // A la derecha del evento; si no cabe, a la izquierda
  let left = (caja.right - base.left) / escala + 12
  if (left + ancho > anchoBase) left = (caja.left - base.left) / escala - ancho - 12
  left = Math.max(8, left)

  const top = Math.max(8, Math.min((caja.top - base.top) / escala - 40, altoBase - 360))

  posicion.value = { left, top }
  eventoHover.value = evento
}

function ocultarTarjeta() {
  eventoHover.value = null
}

// Fecha con la que se abrió el calendario (se lee una sola vez; si la leyera el computed,
// cada vez que cambias de mes se reconstruirían las opciones)
const fechaAlEntrar = fechaInicial.value

// En celular el calendario cambia de vista y de botones. Se lee al inicio para que
// no haya un parpadeo, y se actualiza si giras el teléfono o cambias el tamaño de la ventana
const pantalla = window.matchMedia('(max-width: 700px)')
const esCelular = ref(pantalla.matches)

function actualizarPantalla() {
  esCelular.value = pantalla.matches
}

onMounted(() => pantalla.addEventListener('change', actualizarPantalla))
onUnmounted(() => pantalla.removeEventListener('change', actualizarPantalla))

// computed: se recalcula solo cuando cambia esCelular
// computed<any>: FullCalendar pide un tipo muy estricto para las opciones y el editor marcaba error en :options
const calendarOptions = computed<any>(() => ({
  // dayGrid = mes, timeGrid = semana y día, list = lista
  plugins: [themePlugin, dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin],
  // En celular empieza en lista (se lee mejor que la cuadrícula del mes)
  initialView: esCelular.value ? 'listWeek' : 'dayGridMonth',
  initialDate: fechaAlEntrar, // undefined la primera vez = hoy
  locale: 'es',
  // Computadora: título a la izquierda; a la derecha vistas, hoy, y flechas (prevYear/nextYear saltan un año)
  // Celular: título y flechas arriba; las vistas y "hoy" van abajo (footerToolbar)
  headerToolbar: esCelular.value
    ? { start: 'title', end: 'prev,next' }
    : {
        start: 'title',
        end: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek today prevYear,prev,next,nextYear',
      },
  footerToolbar: esCelular.value
    ? { start: 'dayGridMonth,timeGridDay,listWeek', end: 'today' }
    : false,
 // Textos en español. En la versión 7 ya no existe buttonText: los botones usan estas opciones
  // (el locale 'es' pone los días y meses en español, pero estos textos hay que escribirlos aquí)
  todayText: 'Hoy',
  monthText: 'Mes',
  weekTextLong: 'Semana',
  dayText: 'Día',
  listText: 'Lista',
  allDayText: 'Todo el día',
  noEventsText: 'No hay eventos para mostrar',
  // Hora completa en los eventos: "18:00" en vez de "18"
  eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
  // Si un día tiene muchos eventos muestra "+2 más" en vez de estirar la celda
  dayMaxEvents: true,
  // Un mes de 5 semanas se muestra con 5 filas (antes siempre 6, y la última quedaba vacía);
  // así las filas son más altas y el texto de los eventos tiene más espacio
  fixedWeekCount: false,
  // Al dar clic en el número del día se abre esa vista de día
  navLinks: true,
  // Línea con la hora actual en las vistas de semana y día
  nowIndicator: true,
  events: events.value,
  eventClick: clickEvento,
  // Cada vez que cambias de mes/semana/día guardamos la fecha que estás viendo
  datesSet: (info: any) => guardarFecha(info.startStr, info.endStr),
}))
</script>

<template>
  <!-- data-color-scheme="dark" activa el modo oscuro del calendario (técnica de la doc) -->
  <div ref="contenedor" class="calendario" data-color-scheme="dark">
    <FullCalendar :options="calendarOptions">
      <!-- El nombre del evento se parte en varias líneas en vez de cortarse -->
      <template v-slot:eventContent="info">
        <span
          class="evento-contenido"
          @mouseenter="mostrarTarjeta(info.event.id, $event)"
          @mouseleave="ocultarTarjeta"
        >
          <span v-if="info.timeText" class="evento-hora">{{ info.timeText }}</span>
          <span class="evento-texto">{{ info.event.title }}</span>
          <span v-if="info.event.extendedProps.marca" class="evento-marca">
            {{ simbolos[info.event.extendedProps.marca] }}
          </span>
        </span>
      </template>
    </FullCalendar>

    <!-- Leyenda: qué significa cada color -->
    <div class="calendario__leyenda">
      <span v-for="(color, tipo) in colores" :key="tipo" class="calendario__tipo">
        <span class="calendario__punto" :style="{ background: color }"></span>
        {{ nombres[tipo] }}
      </span>
    </div>

    <!-- Tarjeta flotante con los datos del evento (no estorba al mouse: pointer-events none) -->
    <div v-if="eventoHover" class="tarjeta" :style="{ left: posicion.left + 'px', top: posicion.top + 'px' }">
      <img v-if="juegoHover" class="tarjeta__img" :src="juegoHover.cover" :alt="juegoHover.title" />
      <div class="tarjeta__cuerpo">
        <span class="tarjeta__tipo" :style="{ background: colores[eventoHover.tipo] }">
          {{ nombres[eventoHover.tipo] }}
        </span>
        <h4 class="tarjeta__titulo">{{ eventoHover.nombre }}</h4>
        <p class="tarjeta__texto">{{ eventoHover.descripcion }}</p>

        <div v-if="juegoHover" class="tarjeta__tags">
          <span v-for="tag in juegoHover.tags.slice(0, 4)" :key="tag" class="tarjeta__tag">{{ tag }}</span>
        </div>

        <div class="tarjeta__pie">
          <span class="tarjeta__fecha">{{ eventoHover.hora }} h</span>
          <PrecioTag v-if="juegoHover" :price="juegoHover.price" :descuento="juegoHover.descuento" compacto />
        </div>
        <span v-if="marcaDe(eventoHover)" class="tarjeta__marca">
          {{ simbolos[marcaDe(eventoHover)] }} {{ textosMarca[marcaDe(eventoHover)] }}
        </span>
      </div>
    </div>

    <!-- Ventana con los datos del evento (ahora es el componente EventoCountdown) -->
    <EventoCountdown v-if="eventoSeleccionado" :evento="eventoSeleccionado" desde-calendario @close="cerrar" />
  </div>
</template>

<style scoped>
/* Fondo semitransparente: deja ver el fondo de la página, igual que en la principal */
.calendario {
  position: relative; /* la tarjeta flotante se coloca respecto a este cuadro */
  background: rgba(27, 40, 56, 0.45);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
  padding: 16px;
}

/* Deja que el nombre del evento se parta en varias líneas en vez de cortarse */
.evento-texto {
  white-space: normal;
  line-height: 1.25;
  /* break-word solo parte una palabra si de plano no cabe (antes: "Transmisió / n") */
  overflow-wrap: break-word;
  font-weight: 600;
}

/* Texto blanco en todos los eventos (el tema del calendario lo ponía oscuro sobre las barras de colores).
   La sombra suave ayuda a que se lea mejor sobre el color de la barra */
.evento-contenido {
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}

.evento-hora {
  margin-right: 4px;
  opacity: 0.8;
}

.evento-marca {
  margin-left: 4px;
  color: #beee11;
}

/* Tarjeta al pasar el mouse */
.tarjeta {
  position: absolute;
  z-index: 30;
  width: 300px;
  background: #1c2634;
  border: 1px solid #2a475e;
  border-radius: 4px;
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.65);
  overflow: hidden;
  pointer-events: none;
  font-family: Arial, sans-serif;
  text-align: left;
}

.tarjeta__img {
  width: 100%;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  display: block;
}

.tarjeta__cuerpo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px 14px;
}

.tarjeta__tipo {
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 3px;
  color: #0f141c;
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
}

.tarjeta__titulo {
  margin: 0;
  color: #ffffff;
  font-size: 1rem;
}

.tarjeta__texto {
  margin: 0;
  color: #acb2b8;
  font-size: 0.8rem;
  line-height: 1.4;
}

.tarjeta__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.tarjeta__tag {
  padding: 3px 7px;
  border-radius: 2px;
  background: #2a3b4d;
  color: #c7d5e0;
  font-size: 0.7rem;
}

.tarjeta__pie {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tarjeta__fecha {
  color: #66c0f4;
  font-size: 0.82rem;
}

.tarjeta__marca {
  color: #beee11;
  font-size: 0.78rem;
  font-weight: 700;
}

.calendario__leyenda {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #2a475e;
}

.calendario__tipo {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #c7d5e0;
  font-family: Arial, sans-serif;
  font-size: 0.85rem;
}

.calendario__punto {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

/* Celulares */
@media (max-width: 700px) {
  .calendario {
    padding: 8px;
  }

  .calendario__leyenda {
    gap: 10px;
  }
}
</style>