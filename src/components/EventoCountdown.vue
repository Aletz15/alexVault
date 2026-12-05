<script setup lang="ts">

import { computed } from 'vue'
import type { Evento } from '../interfaces/evento.interface'
import { useSesion } from '../composables/usesesion'
import { useAsistencia } from '../composables/useasistencia'
import { colores, nombres, nombresImportancia, fechaBonita, tiposConAsistencia } from '../data/calendario'

const props = defineProps<{
  evento: Evento
  desdeCalendario?: boolean
}>()

const emit = defineEmits<{
  (x: 'close'): void
}>()

const conAsistencia = computed(() => tiposConAsistencia.includes(props.evento.tipo))

const { esAdmin } = useSesion()
const { asistire, alternarAsistencia, asisten } = useAsistencia()
</script>

<template>
  <Teleport to="body">
    <!-- click fuera cierra -->
    <div class="evento-fondo" @click.self="emit('close')">
      <div class="evento-ventana">
        <!-- Franja de color según el tipo de evento -->
        <div class="evento-ventana__franja" :style="{ background: colores[evento.tipo] }"></div>

        <div class="evento-ventana__cuerpo">
          <div class="evento-ventana__etiquetas">
            <span class="evento-ventana__tipo" :style="{ background: colores[evento.tipo] }">
              {{ nombres[evento.tipo] }}
            </span>
            <span
              class="evento-ventana__importancia"
              :class="`evento-ventana__importancia--${evento.importancia}`"
            >
              Importancia {{ nombresImportancia[evento.importancia] }}
            </span>
          </div>

          <h3 class="evento-ventana__titulo">{{ evento.nombre }}</h3>
          <p class="evento-ventana__fecha">{{ fechaBonita(evento.fecha) }} · {{ evento.hora }}</p>
          <p v-if="evento.fechaFin > evento.fecha" class="evento-ventana__dato">
            Hasta el {{ fechaBonita(evento.fechaFin) }}
          </p>

          <!-- Lugar y cuántos asistirán (todos lo ven) -->
          <div class="evento-ventana__cajas" :class="{ 'evento-ventana__caja--una' : !conAsistencia }">
            <div class="evento-ventana__caja">
              <span class="evento-ventana__caja-label">Lugar</span>
              <span class="evento-ventana__caja-valor">{{ evento.lugar }}</span>
            </div>
            <div v-if="conAsistencia" class="evento-ventana__caja">
              <span class="evento-ventana__caja-label">Asistirán</span>
              <span class="evento-ventana__caja-valor">
                {{ asisten(evento.id).length }}
                {{ asisten(evento.id).length === 1 ? 'persona' : 'personas' }}
              </span>
            </div>
          </div>

          <!-- Lista de usernames: solo el administrador -->
          <div v-if="conAsistencia && esAdmin && asisten(evento.id).length > 0" class="evento-ventana__admin">
            <span class="evento-ventana__admin-titulo">Solo administrador · quiénes asistirán</span>
            <div class="evento-ventana__chips">
              <span v-for="user in asisten(evento.id)" :key="user.usuarioId" class="evento-ventana__chip">
                {{ user.username }}
              </span>
            </div>
          </div>

          <p class="evento-ventana__texto">{{ evento.descripcion }}</p>

          <div class="evento-ventana__botones">
            <!-- registrar / quitar asistencia -->
            <button
              v-if="conAsistencia"
              type="button"
              class="evento-ventana__asistir"
              :class="{ 'evento-ventana__asistir--activo': asistire(evento.id) }"
              @click="alternarAsistencia(evento.id)"
            >
              {{ asistire(evento.id) ? '✓ Asistencia registrada' : 'Registrar asistencia' }}
            </button>

            <RouterLink
              v-if="evento.juegoId"
              :to="
                desdeCalendario
                  ? { name: 'juegoDesdeCalendario', params: { gameId: evento.juegoId, calendario: 'calendario' } }
                  : { name: 'juego', params: { gameId: evento.juegoId } }
              "
              class="evento-ventana__ver"
              @click="emit('close')"
            >
              Ver juego &rarr;
            </RouterLink>

            <button type="button" class="evento-ventana__cerrar" @click="emit('close')">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.evento-fondo {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.evento-ventana {
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
  background: linear-gradient(180deg, #1f3045, #16212f);
  border: 1px solid #2a475e;
  border-radius: 12px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
  font-family: Arial, sans-serif;
}

.evento-ventana__franja {
  height: 6px;
}

.evento-ventana__cuerpo {
  padding: 24px;
}

.evento-ventana__etiquetas {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.evento-ventana__tipo {
  padding: 4px 12px;
  border-radius: 999px;
  color: #0b1018;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

/* La importancia cambia de color según el nivel */
.evento-ventana__importancia {
  padding: 4px 10px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
}

.evento-ventana__importancia--alta {
  color: #f0ad4e;
  border-color: #f0ad4e;
}

.evento-ventana__importancia--media {
  color: #66c0f4;
  border-color: #66c0f4;
}

.evento-ventana__importancia--baja {
  color: #8fa3b6;
  border-color: #8fa3b6;
}

.evento-ventana__titulo {
  margin: 14px 0 6px;
  color: #ffffff;
  font-size: 1.4rem;
  line-height: 1.2;
}

.evento-ventana__fecha {
  margin: 0 0 16px;
  color: #66c0f4;
  font-size: 0.85rem;
  text-transform: capitalize;
}

.evento-ventana__dato {
  margin: -8px 0 16px;
  color: #c7d5e0;
  font-size: 0.8rem;
}

/* Cajitas de lugar y asistentes */
.evento-ventana__cajas {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
}

.evento-ventana__caja {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 10px 12px;
  background: rgba(15, 20, 28, 0.55);
  border: 1px solid #23364b;
  border-radius: 8px;
}

.evento-ventana__caja-label {
  color: #8fa3b6;
  font-size: 0.62rem;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.evento-ventana__caja-valor {
  color: #ffffff;
  font-size: 0.85rem;
}

/* Recuadro solo para el admin, con las etiquetas de usernames */
.evento-ventana__admin {
  margin-bottom: 16px;
  padding: 12px;
  background: rgba(190, 238, 17, 0.05);
  border: 1px dashed #4b6a1f;
  border-radius: 8px;
}

.evento-ventana__admin-titulo {
  display: block;
  margin-bottom: 8px;
  color: #beee11;
  font-size: 0.62rem;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}

.evento-ventana__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.evento-ventana__chip {
  padding: 4px 10px;
  background: rgba(102, 192, 244, 0.12);
  border: 1px solid #2a475e;
  border-radius: 999px;
  color: #9fd4f5;
  font-size: 0.75rem;
}

.evento-ventana__texto {
  margin: 0 0 20px;
  color: #c7d5e0;
  font-size: 0.9rem;
  line-height: 1.55;
}

.evento-ventana__botones {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.evento-ventana__asistir,
.evento-ventana__ver,
.evento-ventana__cerrar {
  padding: 11px 16px;
  border: none;
  border-radius: 6px;
  font-family: Arial, sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: filter 0.2s ease, border-color 0.2s ease;
}

.evento-ventana__asistir {
  flex: 1;
  background: linear-gradient(135deg, #5ba32b, #7bc43f);
  color: #ffffff;
}

/* Ya registrada: verde sólido */
.evento-ventana__asistir--activo {
  background: #5ba32b;
}

.evento-ventana__ver {
  background: linear-gradient(135deg, #1a9fff, #66c0f4);
  color: #0b1018;
}

.evento-ventana__cerrar {
  background: none;
  border: 1px solid #2a475e;
  color: #c7d5e0;
  font-weight: 400;
}

.evento-ventana__asistir:hover,
.evento-ventana__ver:hover {
  filter: brightness(1.12);
}

.evento-ventana__cerrar:hover {
  color: #ffffff;
  border-color: #66c0f4;
}

/* Celulares */
@media (max-width: 700px) {
  .evento-ventana__cuerpo {
    padding: 18px;
  }

  .evento-ventana__botones {
    flex-direction: column;
  }

  .evento-ventana__asistir,
  .evento-ventana__ver,
  .evento-ventana__cerrar {
    text-align: center;
  }
}
</style>