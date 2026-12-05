import type { JuegoCarrito } from './carrito.interface'


export interface Compra{
    id: number
    numero: number //pedido num
    fecha: string //fecha compra
    juegos: JuegoCarrito[] //juegos de esa compra y precio
    total: number
}