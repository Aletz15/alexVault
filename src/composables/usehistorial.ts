import {ref, computed} from 'vue'
import type { Compra } from '../interfaces/compra.interface.ts'
import type { JuegoCarrito } from '../interfaces/carrito.interface.ts'


const compras = ref<Compra[]>([])

//lista de cada compra en el historias compras
export const useHistorial = () => {

    //reduce recorre lista y va sumando el total de cada compra
    //suma empieza 0, compra lo que toca en la vuelta se actualiza solo con el computed
    const totalGastado = computed(() => compras.value.reduce((suma, compra) => suma + compra.total, 0))

    //recibe los juegos que habia en el carrito y total pagado
    //push agrega la compra alfinal de la lista 
    function registrarCompra(juegos: JuegoCarrito[], total: number){
        compras.value.push({
            id: new Date().getTime(),
            numero: compras.value.length + 1,
            fecha: new Date().toLocaleString('es-MX'),
            juegos:juegos,
            total: total,
        })
    }

    //al cerrar sesion de borra la lista
    function vaciarHistorial(){
        compras.value = []
    }

    return{
        compras, // historialview
        totalGastado, //''
        registrarCompra, //usecarrito
        vaciarHistorial, //appvue
    }

}