<script setup lang="ts">
// Formulario para crear un evento. Solo lo ve el administrador (CalendarioView lo muestra con v-if="esAdmin").
// Se ve como ventana encima de la página, igual que AuthModal.
import { reactive, ref, computed } from 'vue'
import type { EventoForm } from '../interfaces/evento.interface'
import { useEventos } from '../composables/useeventos'
import { games } from '../data/games'
import { tipos, nombres, importancias, nombresImportancia, hoy, diasMaximos, sumarDias } from '../data/calendario'

// Eventos que le avisa al padre (CalendarioView)
const emit = defineEmits<{
  (x: 'close'): void
  (x: 'creado', nombre: string): void
}>()

const { agregarEvento } = useEventos()

// Objeto reactivo tipado con la interfaz (igual que registroForm en FormRegistro)
const eventoForm = reactive<EventoForm>({
  nombre: '',
  fecha: hoy,
  fechaFin: hoy,
  hora: '12:00',
  tipo: 'torneo',
  importancia: 'media',
  lugar: '',
  descripcion: '',
  juegoId: '',
})

const error = ref('')

// Última fecha a la que puede llegar este evento según su tipo
// (actualización y lanzamiento: 1 día, torneo y transmisión: hasta 4 días)
const fechaMaxima = computed(() => sumarDias(eventoForm.fecha, diasMaximos[eventoForm.tipo] - 1))

// Los eventos de 1 solo día no dejan elegir fecha de fin
const unSoloDia = computed(() => diasMaximos[eventoForm.tipo] === 1)

// Si cambias la fecha de inicio o el tipo, la fecha de fin se acomoda sola:
// no puede quedar antes del inicio ni después del máximo del tipo
function acomodarFin() {
  if (!eventoForm.fecha) return

  if (eventoForm.fechaFin < eventoForm.fecha) {
    eventoForm.fechaFin = eventoForm.fecha
  }
  if (eventoForm.fechaFin > fechaMaxima.value) {
    eventoForm.fechaFin = fechaMaxima.value
  }
}

// Devuelve el mensaje del primer error, o '' si todo está bien
function validar(): string {
  const { nombre, fecha, fechaFin, hora, lugar, descripcion, tipo } = eventoForm

  if (!nombre.trim() || !fecha || !fechaFin || !hora || !lugar.trim() || !descripcion.trim()) {
    return 'Completa todos los campos (el juego es opcional)'
  }
  if (fechaFin < fecha) return 'La fecha de fin no puede ser antes que la de inicio'
  if (fechaFin > fechaMaxima.value) {
    return `${nombres[tipo]}: dura máximo ${diasMaximos[tipo]} día(s)`
  }
  return ''
}

function enviar() {
  error.value = validar()
  if (error.value) return

  agregarEvento(eventoForm)
  emit('creado', eventoForm.nombre.trim())
  emit('close')
}
</script>

<template>
  <!-- Clic en el fondo oscuro cierra la ventana -->
  <div class="modal-backdrop" @click.self="emit('close')">
    <section class="modal">
      <button class="modal__close" aria-label="Cerrar" @click="emit('close')">&times;</button>

      <form class="modal__form" @submit.prevent="enviar">
        <h2 class="modal__title">Crear evento</h2>

        <label class="modal__field">Nombre del evento
          <input v-model="eventoForm.nombre" type="text" />
        </label>

        <div class="modal__row">
          <label class="modal__field">Tipo
            <select v-model="eventoForm.tipo" @change="acomodarFin">
              <option v-for="tipo in tipos" :key="tipo" :value="tipo">{{ nombres[tipo] }}</option>
            </select>
          </label>
          <label class="modal__field">Importancia
            <select v-model="eventoForm.importancia">
              <option v-for="nivel in importancias" :key="nivel" :value="nivel">
                {{ nombresImportancia[nivel] }}
              </option>
            </select>
          </label>
        </div>

        <div class="modal__row">
          <label class="modal__field">Fecha de inicio
            <input v-model="eventoForm.fecha" type="date" @change="acomodarFin" />
          </label>
          <label class="modal__field">Fecha de fin
            <input
              v-model="eventoForm.fechaFin"
              type="date"
              :min="eventoForm.fecha"
              :max="fechaMaxima"
              :disabled="unSoloDia"
            />
          </label>
        </div>

        <label class="modal__field">Hora
          <input v-model="eventoForm.hora" type="time" />
        </label>

        <label class="modal__field">Lugar
          <input v-model="eventoForm.lugar" type="text" placeholder="Ej. En línea, Auditorio, Discord..." />
        </label>

        <label class="modal__field">Juego relacionado (opcional)
          <select v-model="eventoForm.juegoId">
            <option value="">Ninguno</option>
            <option v-for="game in games" :key="game.id" :value="game.id">{{ game.title }}</option>
          </select>
        </label>

        <label class="modal__field">Descripción
          <textarea v-model="eventoForm.descripcion" rows="3"></textarea>
        </label>

        <p v-if="error" class="modal__error">{{ error }}</p>

        <button type="submit" class="modal__submit">Crear evento</button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.modal {
  position: relative;
  width: 100%;
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  background: #1b2838;
  border-radius: 8px;
  padding: 28px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
  font-family: Arial, sans-serif;
  text-align: left;
}

.modal__close {
  position: absolute;
  top: 10px;
  right: 14px;
  background: none;
  border: none;
  color: #8f98a0;
  font-size: 1.8rem;
  line-height: 1;
  cursor: pointer;
}

.modal__close:hover {
  color: #ffffff;
}

.modal__title {
  margin: 0 0 18px;
  color: #ffffff;
  font-size: 1.4rem;
  font-weight: 700;
}

.modal__form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal__row {
  display: flex;
  gap: 12px;
}

.modal__row .modal__field {
  flex: 1;
  min-width: 0;
}

.modal__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #c7d5e0;
  font-size: 0.85rem;
  font-weight: 700;
}

.modal__field input,
.modal__field select,
.modal__field textarea {
  background: #0f141c;
  border: 1px solid #2f4257;
  border-radius: 4px;
  color: #ffffff;
  font-family: Arial, sans-serif;
  font-size: 0.95rem;
  padding: 10px;
  color-scheme: dark;
}

.modal__field textarea {
  resize: vertical;
}

.modal__field input:focus,
.modal__field select:focus,
.modal__field textarea:focus {
  outline: none;
  border-color: #66c0f4;
}

.modal__error {
  margin: 0;
  color: #ff6b6b;
  font-size: 0.9rem;
}

.modal__submit {
  margin-top: 6px;
  background: #66c0f4;
  border: none;
  border-radius: 4px;
  color: #0f141c;
  font-size: 1rem;
  font-weight: 700;
  padding: 11px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.modal__submit:hover {
  background: #8ed2ff;
}
</style>