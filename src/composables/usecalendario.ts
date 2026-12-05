import { ref } from 'vue'

// Igual que useSesion: la variable está FUERA de la función a propósito,
// así se queda guardada aunque el calendario se destruya al cambiar de página.
// Aquí guardamos qué fecha estaba viendo el calendario (formato '2026-10-15').
const fechaInicial = ref<string | undefined>(undefined)

export const useCalendario = () => {
  // FullCalendar nos da dónde empieza y dónde termina lo que se ve
  // (en el mes incluye días del mes anterior y del siguiente).
  // Guardamos el punto de en medio, que siempre cae dentro del mes, semana o día que se está viendo.
  function guardarFecha(inicio: string, fin: string) {
    const a = new Date(inicio.slice(0, 10) + 'T00:00:00')
    const b = new Date(fin.slice(0, 10) + 'T00:00:00')
    const medio = new Date((a.getTime() + b.getTime()) / 2)

    const mes = String(medio.getMonth() + 1).padStart(2, '0')
    const dia = String(medio.getDate()).padStart(2, '0')
    fechaInicial.value = `${medio.getFullYear()}-${mes}-${dia}`
  }

  return {
    fechaInicial,
    guardarFecha,
  }
}