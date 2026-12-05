import { ref } from 'vue'

// Igual que useSesion: la variable está FUERA de la función a propósito,
// así se queda guardada aunque el calendario se destruya al cambiar de página.
// Aquí guardamos en qué mes estaba el calendario (formato '2026-10-15').
const fechaInicial = ref<string | undefined>(undefined)

export const useCalendario = () => {
  // FullCalendar nos da el inicio de lo que se ve (incluye días del mes anterior),
  // le sumamos 15 días para caer siempre dentro del mes que se está viendo
  function guardarFecha(inicio: string) {
    const fecha = new Date(inicio.slice(0, 10) + 'T00:00:00')
    fecha.setDate(fecha.getDate() + 15)

    const mes = String(fecha.getMonth() + 1).padStart(2, '0')
    const dia = String(fecha.getDate()).padStart(2, '0')
    fechaInicial.value = `${fecha.getFullYear()}-${mes}-${dia}`
  }

  return {
    fechaInicial,
    guardarFecha,
  }
}