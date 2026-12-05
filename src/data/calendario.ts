// Datos del calendario que usan varios componentes (así no se repiten en cada archivo,
// igual que categories.ts o inicio.ts)
import type { TipoEvento, Importancia } from '../interfaces/evento.interface'

// Los 5 tipos de evento, en el orden en que se ven en los filtros y la leyenda
export const tipos: TipoEvento[] = ['lanzamiento', 'oferta', 'torneo', 'transmision', 'actualizacion']

// Tipos de evento donde tiene sentido registrar asistencia (a una oferta o a una actualización no se "asiste")
export const tiposConAsistencia: TipoEvento[] = ['torneo', 'transmision', 'lanzamiento']

// Cuántos días puede durar cada tipo de evento (lo usa el formulario del admin).
// Una actualización o un lanzamiento llegan en un solo día; torneos y transmisiones (maratones) duran hasta 4 días
export const diasMaximos: Record<string, number> = {
  lanzamiento: 1,
  oferta: 3,
  torneo: 4,
  transmision: 4,
  actualizacion: 1,
}

// Un color por tipo de evento
export const colores: Record<string, string> = {
  lanzamiento: '#66c0f4',
  oferta: '#5ba32b',
  torneo: '#d9534f',
  transmision: '#b36bff',
  actualizacion: '#f0ad4e',
}

// Nombres con acento para la leyenda, los filtros y la ventana
export const nombres: Record<string, string> = {
  lanzamiento: 'Lanzamiento',
  oferta: 'Oferta',
  torneo: 'Torneo',
  transmision: 'Transmisión',
  actualizacion: 'Actualización',
}

// Niveles de importancia, de mayor a menor (los usa el formulario del admin)
export const importancias: Importancia[] = ['alta', 'media', 'baja']

export const nombresImportancia: Record<string, string> = {
  alta: 'Alta',
  media: 'Media',
  baja: 'Baja',
}

// Marca que lleva un evento cuando su juego está en tu lista de deseados o en tu biblioteca
export type Marca = '' | 'deseado' | 'biblioteca'

export const simbolos: Record<string, string> = {
  deseado: '♥',
  biblioteca: '◆',
}

export const textosMarca: Record<string, string> = {
  deseado: 'En tu lista de deseados',
  biblioteca: 'En tu biblioteca',
}

// Fecha de hoy como texto '2026-10-31' (igual que en usecalendario.ts) para compararla con eventos.json
const ahora = new Date()
const mes = String(ahora.getMonth() + 1).padStart(2, '0')
const dia = String(ahora.getDate()).padStart(2, '0')
export const hoy = `${ahora.getFullYear()}-${mes}-${dia}`

// "2026-10-30" + 3 días -> "2026-11-02" (para saber hasta qué fecha puede llegar un evento)
export function sumarDias(fecha: string, dias: number): string {
  if (!fecha) return ''
  const f = new Date(fecha + 'T00:00:00')
  f.setDate(f.getDate() + dias)

  const mes = String(f.getMonth() + 1).padStart(2, '0')
  const dia = String(f.getDate()).padStart(2, '0')
  return `${f.getFullYear()}-${mes}-${dia}`
}

// "2026-10-30" -> "viernes, 30 de octubre de 2026"
export function fechaBonita(fecha: string): string {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// "2026-10-30" -> "30 de octubre"
export function diaMes(fecha: string): string {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })
}