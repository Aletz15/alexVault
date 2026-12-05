// 5 tipos de evento calendario
export type TipoEvento = 'lanzamiento' | 'oferta' | 'torneo' | 'transmision' | 'actualizacion'

//importancia del evento
export type Importancia = 'alta' | 'media' | 'baja'

//formato de cada evento archivo json
export interface Evento{
    id: number
    nombre: string  
    fecha: string
    fechaFin: string
    hora: string
    tipo: TipoEvento
    importancia: Importancia
    lugar: string
    descripcion: string
    juegoId?: string
}

//datos form para crear nuevo evento adm
export interface EventoForm{
    nombre:string
    fecha:string
    fechaFin: string
    hora:string
    tipo: TipoEvento
    importancia: Importancia
    lugar: string
    descripcion: string
    juegoId?:string
}