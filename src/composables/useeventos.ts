import { ref } from 'vue'
import eventosJson from '../data/eventos.json'
import type { Evento, EventoForm } from '../interfaces/evento.interface'


const eventos = ref<Evento[]>(eventosJson as Evento[])

export const useEventos = () => {
    function agregarEvento(form: EventoForm){
        eventos.value.push({
            id: Date.now(),
            nombre: form.nombre.trim(),
            fecha: form.fecha,
            fechaFin: form.fechaFin,
            hora: form.hora,
            tipo: form.tipo,
            importancia: form.importancia,
            lugar: form.lugar.trim(),
            descripcion: form.descripcion.trim(),
            juegoId: form.juegoId || undefined,
        })
    }

    return{
        eventos,
        agregarEvento,
    }
}
