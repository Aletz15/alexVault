<script setup lang="ts">
// Página del calendario: filtros a la izquierda, calendario al centro y próximos eventos a la derecha.
// Aquí vive el estado de los filtros; los componentes hijos solo lo muestran (props) y avisan (emit).
import { ref, computed, onMounted } from 'vue'
import FullCalendar from '../components/FullCalendar.vue'
import FiltrosCalendario from '../components/FiltrosCalendario.vue'
import PanelProximos from '../components/PanelProximos.vue'
import FormEvento from '../components/FormEvento.vue'
import { tipos, importancias } from '../data/calendario'
import { useSesion } from '../composables/usesesion'
import { useEventos } from '../composables/useeventos'
import { useWishlist } from '../composables/usewishlist'
import { useBiblioteca } from '../composables/usebiblioteca'

// Invitado: no ve el calendario (igual que Wishlist o Biblioteca, se le pide iniciar sesión).
// Usuario: consulta los eventos. Administrador (esAdmin): además puede crear eventos.
const { usuarioActual, esAdmin, avisarCalendario } = useSesion()

// Si un invitado entra, se abre la ventana de login con el aviso del calendario
onMounted(() => {
  if (!usuarioActual.value) avisarCalendario()
})

// Los eventos viven en un composable para que los que cree el admin también salgan aquí
const { eventos } = useEventos()

// Ventana para crear evento (solo admin) y aviso cuando se crea uno
const mostrarForm = ref(false)
const mensaje = ref('')

function alCrear(nombre: string) {
  mensaje.value = `Evento creado: ${nombre}`
}

const { estaEnWishlist } = useWishlist()
const { estaEnBiblioteca } = useBiblioteca()

// Tipos marcados (al inicio están todos) y los dos filtros de "Mis juegos"
const tiposActivos = ref<string[]>([...tipos])
const soloDeseados = ref(false)
const soloBiblioteca = ref(false)

//niveles de importancias marcados al inicio/ rango fechas 
const importanciasActivas = ref<string[]>([...importancias])
const desde = ref('')
const hasta = ref('')

function alternarImportancia(nivel: string) {
  if (importanciasActivas.value.includes(nivel)) {
    importanciasActivas.value = importanciasActivas.value.filter((n) => n !== nivel)
  } else {
    importanciasActivas.value.push(nivel)
  }
}

//borra las dos fechas del filtro de rango
function limpiarFechas() {
  desde.value = ''
  hasta.value = ''
}


// Marca o desmarca un tipo de evento
function alternarTipo(tipo: string) {
  if (tiposActivos.value.includes(tipo)) {
    tiposActivos.value = tiposActivos.value.filter((t) => t !== tipo)
  } else {
    tiposActivos.value.push(tipo)
  }
}

// Cuántos eventos hay de cada tipo (se ve junto a cada casilla)
const conteos = computed(() => {
  const cuenta: Record<string, number> = {}
  for (const evento of eventos.value) {
    cuenta[evento.tipo] = (cuenta[evento.tipo] ?? 0) + 1
  }
  return cuenta
})

//cauntos eventos hay de cada nivel de importancia
const conteosImportancia = computed(() => {
  const cuenta: Record<string, number> = {}
  for (const evento of eventos.value) {
    cuenta[evento.importancia] = (cuenta[evento.importancia] ?? 0) + 1
  }
  return cuenta
})

// Cuántos eventos son de juegos de tu lista de deseados / tu biblioteca
const cantDeseados = computed(() => eventos.value.filter((e) => e.juegoId && estaEnWishlist(e.juegoId)).length)
const cantBiblioteca = computed(() => eventos.value.filter((e) => e.juegoId && estaEnBiblioteca(e.juegoId)).length)

// Los eventos que se ven: primero por tipo y luego, si hay una casilla de "Mis juegos" marcada,
// solo los de esos juegos. computed: se recalcula solo cuando cambia algo.
const eventosFiltrados = computed(() =>
  eventos.value.filter((e) => {
    if (tiposActivos.value.length > 0 && !tiposActivos.value.includes(e.tipo)) return false
    if (importanciasActivas.value.length > 0 && !importanciasActivas.value.includes(e.importancia)) return false
    if (desde.value && e.fecha < desde.value) return false
    if (hasta.value && e.fecha > hasta.value) return false

    if (!soloDeseados.value && !soloBiblioteca.value) return true

    const deseado = soloDeseados.value && !!e.juegoId && estaEnWishlist(e.juegoId)
    const comprado = soloBiblioteca.value && !!e.juegoId && estaEnBiblioteca(e.juegoId)
    return deseado || comprado
  }),
)
</script>

<template>
  <section class="calendario-page">
    <h1 class="calendario-page__title">Calendario</h1>

    <!-- Invitado: sin sesión no hay calendario -->
    <div v-if="!usuarioActual" class="calendario-page__aviso">
      <p>Inicia sesión para consultar los eventos del calendario.</p>
      <button class="calendario-page__boton" @click="avisarCalendario">Iniciar sesión</button>
    </div>

    <template v-else>
      <p class="calendario-page__text">
        Lanzamientos, ofertas, torneos y transmisiones. Toca un evento para ver el juego.
      </p>

      <!-- Solo el administrador ve esto -->
      <div v-if="esAdmin" class="calendario-page__admin">
        <span class="calendario-page__rol">Modo administrador</span>
        <button class="calendario-page__boton" @click="mostrarForm = true">+ Crear evento</button>
      </div>

      <p v-if="mensaje" class="calendario-page__mensaje">{{ mensaje }}</p>

      <div class="calendario-page__layout">
      <FiltrosCalendario
          class="calendario-page__izq"
          :tiposActivos="tiposActivos"
          :conteos="conteos"
          :importanciasActivas="importanciasActivas"
          :conteosImportancia="conteosImportancia"
          :desde="desde"
          :hasta="hasta"
          :soloDeseados="soloDeseados"
          :soloBiblioteca="soloBiblioteca"
          :cantDeseados="cantDeseados"
          :cantBiblioteca="cantBiblioteca"
          @alternarTipo="alternarTipo"
          @alternarImportancia="alternarImportancia"
          @cambiarDesde="desde = $event"
          @cambiarHasta="hasta = $event"
          @limpiarFechas="limpiarFechas"
          @alternarDeseados="soloDeseados = !soloDeseados"
          @alternarBiblioteca="soloBiblioteca = !soloBiblioteca"
        />

        <FullCalendar class="calendario-page__centro" :eventos="eventosFiltrados" />

        <PanelProximos class="calendario-page__der" :eventos="eventosFiltrados" />
      </div>
    </template>

    <!-- Formulario para crear evento (solo existe si eres admin) -->
    <FormEvento v-if="esAdmin && mostrarForm" @close="mostrarForm = false" @creado="alCrear" />
  </section>
</template>

<style scoped>
.calendario-page {
  max-width: 1560px;
  margin: 0 auto;
  padding: 24px 20px 40px;
}

.calendario-page__title {
  margin: 0 0 6px;
  color: #ffffff;
  font-family: Arial, sans-serif;
  font-size: 2rem;
}

/* Aviso para el invitado (mismo estilo que en Lista de deseados) */
.calendario-page__aviso {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 24px;
  background: rgba(22, 32, 45, 0.75);
  border: 1px dashed #2a475e;
  border-radius: 6px;
  color: #c7d5e0;
  font-family: Arial, sans-serif;
}

.calendario-page__admin {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.calendario-page__rol {
  padding: 3px 10px;
  border-radius: 3px;
  background: rgba(190, 238, 17, 0.15);
  color: #beee11;
  font-family: Arial, sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
}

.calendario-page__boton {
  padding: 9px 16px;
  background: #66c0f4;
  border: none;
  border-radius: 4px;
  color: #0f141c;
  font-family: Arial, sans-serif;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}

.calendario-page__boton:hover {
  background: #8ed2ff;
}

.calendario-page__mensaje {
  margin: 0 0 16px;
  padding: 10px 12px;
  border-radius: 4px;
  background: rgba(91, 163, 43, 0.18);
  color: #a4d007;
  font-family: Arial, sans-serif;
  font-size: 0.9rem;
}

.calendario-page__text {
  margin: 0 0 20px;
  color: #8f98a0;
  font-family: Arial, sans-serif;
  font-size: 0.95rem;
}

/* Tres columnas. minmax(0, 1fr) deja que el calendario se encoja sin salirse de la página */
.calendario-page__layout {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr) 260px;
  gap: 18px;
  align-items: start;
}

/* Tablet y celular: una sola columna (filtros, calendario y próximos eventos, uno debajo del otro) */
@media (max-width: 1100px) {
  .calendario-page__layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 700px) {
  .calendario-page {
    padding: 16px 10px 32px;
  }

  .calendario-page__title {
    font-size: 1.5rem;
  }
}
</style>