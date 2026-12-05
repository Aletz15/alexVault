import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { Evento } from '../interfaces/evento.interface'
import { useEventos } from './useeventos'

// Calcula cuál es el próximo evento y cuánto falta para que empiece.
// Lo usa la cuenta regresiva de la barra de arriba (TopBar).
export const useProximoEvento = () => {
  const { eventos } = useEventos()

  // "ahora" se actualiza cada segundo; los computed de abajo se recalculan solos
  const ahora = ref(Date.now())
  let reloj: number | undefined

  onMounted(() => {
    reloj = window.setInterval(() => {
      ahora.value = Date.now()
    }, 1000)
  })

  // Importante: parar el reloj cuando el componente se destruye
  onUnmounted(() => clearInterval(reloj))

  // Cuándo empieza un evento, en milisegundos (fecha + hora del JSON)
  function inicioDe(evento: Evento): number {
    return new Date(`${evento.fecha}T${evento.hora}`).getTime()
  }

  // El evento que empieza más pronto de los que todavía no empiezan
  const proximoEvento = computed<Evento | undefined>(() => {
    let elegido: Evento | undefined
    let menor = Infinity

    for (const evento of eventos.value) {
      const inicio = inicioDe(evento)
      if (inicio > ahora.value && inicio < menor) {
        menor = inicio
        elegido = evento
      }
    }
    return elegido
  })

  // Segundos que faltan para que empiece el próximo evento
  const segundosRestantes = computed(() => {
    const evento = proximoEvento.value
    if (!evento) return 0
    return Math.max(0, Math.floor((inicioDe(evento) - ahora.value) / 1000))
  })

  // NUEVO: las partes de la cuenta regresiva, para dibujarlas en cajitas:
  // días, horas y minutos; si falta menos de un día, horas, minutos y segundos
  const partes = computed(() => {
    const total = segundosRestantes.value
    const dias = Math.floor(total / 86400)
    const horas = Math.floor((total % 86400) / 3600)
    const minutos = Math.floor((total % 3600) / 60)
    const seg = total % 60

    // padStart rellena con ceros: 5 -> '05'
    const dos = (n: number) => String(n).padStart(2, '0')

    if (dias > 0) {
      return [
        { valor: dos(dias), unidad: 'd' },
        { valor: dos(horas), unidad: 'h' },
        { valor: dos(minutos), unidad: 'm' },
      ]
    }
    return [
      { valor: dos(horas), unidad: 'h' },
      { valor: dos(minutos), unidad: 'm' },
      { valor: dos(seg), unidad: 's' },
    ]
  })

  // Texto corto ("7d 22h 55m"), por si se necesita en un title
  const cuenta = computed(() => partes.value.map((parte) => parte.valor + parte.unidad).join(' '))

  return {
    proximoEvento,
    cuenta,
    partes,
  }
}