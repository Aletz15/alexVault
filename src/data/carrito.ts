import type { JuegoCarrito } from '../interfaces/carrito.interface'
import { getGameById } from './games'

export const crearJuegoCarrito = (gameId: string): JuegoCarrito | undefined => {
    const game = getGameById(gameId)
    if(!game) return undefined

    return{
        gameId: game.id,
        title: game.title,
        cover: game.cover,
        price: precioFinal(game.price, game.descuento),
        preventa: game.esProximo ?? false,
    }
}

// 1199.5 -> 'MX $1199.50' (así se muestran los precios en pesos mexicanos en toda la tienda)
export const formatoMX = (cantidad: number): string => {
    return 'MX $' + cantidad.toFixed(2)
}

//convierte precio ejemplo Mex$ 1,199.00 a 1199 para poder sumary quitalacoma
export const precioNumerico = (price:string): number => {
    return Number(price.replace('MX $','').replace(',',''))
}

// Precio final: si el juego tiene descuento le quita ese porcentaje, si no lo deja igual
// ejemplo: precioFinal('Mex$ 399.00', 20) da 'Mex$ 319.20'
export const precioFinal = (price: string, descuento?: number): string => {
    if (!descuento) {
        return price
    }

    const final = (precioNumerico(price) * (100 - descuento)) / 100
    return formatoMX(final)
}

//sumar juegoscarrito
export const totalCarrito = (juegos: JuegoCarrito[]): number => {
    let suma = 0

    for (const juego of juegos){
        suma = suma + precioNumerico(juego.price)
    }

    return suma
}
