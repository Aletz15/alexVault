import { ref } from 'vue'
import type { Asistencia } from '../interfaces/asistencia.interface'
import { useSesion } from './usesesion'

const asistencias = ref<Asistencia[]>([])

export const useAsistencia = () => {
    const {usuarioActual} = useSesion()


function registrarAsistencia(eventoId: number){
    const user = usuarioActual.value
    if(!user) return


asistencias.value.push({
    eventoId,
    usuarioId: user.id,
    username: user.username,
    correo: user.correo,
  })
}

function alternarAsistencia(eventoId: number){
    const user = usuarioActual.value
    if(!user) return

    const existeAsistencia = asistencias.value.some((a) => a.eventoId === eventoId && a.usuarioId === user.id)
    if(existeAsistencia){
        asistencias.value = asistencias.value.filter((a) => !(a.eventoId === eventoId && a.usuarioId === user.id))
    }else{
        registrarAsistencia(eventoId)
    }
}

function asisten(eventoId: number): Asistencia[]{
    return asistencias.value.filter((a) => a.eventoId === eventoId)
}

function asistire(eventoId: number): boolean{
    const user = usuarioActual.value
    if(!user) return false
    return asistencias.value.some((a) => a.eventoId === eventoId && a.usuarioId === user.id)
}

return{
    asistencias,
    registrarAsistencia,
    alternarAsistencia,
    asisten,
    asistire,
 }
}
