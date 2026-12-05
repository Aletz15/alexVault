<script setup lang="ts">

import { useSesion } from '../composables/usesesion.ts'
import {useHistorial} from '../composables/usehistorial.ts'
import { formatoMX } from '../data/carrito'

const { usuarioActual, abrirAuth } = useSesion()
const { compras, totalGastado } = useHistorial()
</script>

<template>
    <!-- Historial compras-->
     <section class="coleccion">
        <p class="coleccion_ruta">
            <RouterLink to="/" class="coleccion__ruta-enlace">Inicio</RouterLink> &gt; Historial de compras
        </p>

        <!-- Sin sesion no hay historial-->
         <template v-if="!usuarioActual">
            <h1 class="coleccion__titulo">Historial de compras</h1>
            <div class="coleccion__aviso">
                <p>Inicia sesion para consultar tus compras.</p>
                <button class="coleccion__boton" @click="abrirAuth">Iniciar sesion</button>
            </div>
         </template>

         <template v-else>
            <div class="coleccion__header">
            <div>
                <h1 class="coleccion__titulo">Historial de compras</h1>
                <p class="coleccion__text">
                    {{ compras.length }} {{ compras.length === 1 ? 'compra' : 'compras' }}
                </p>
            </div>
            <!-- resumen si hay cmopras-->
             <div v-if="compras.length" class="resumen">
                <span class="resumen__etiqueta">Total gastado</span>
                <span class="resumen__monto">{{ formatoMX(totalGastado) }}</span>
             </div>
            </div>

            <div v-if="compras.length" class="historial__lista">
                <article v-for="compra in compras" :key="compra.id" class="compra">
                    <header class="compra__header">
                        <div>
                            <p class="compra__numero">Pedido # {{ compra.numero }}</p>
                            <p class="compra__fecha"> {{ compra.fecha }}</p>
                        </div>
                        <p class="compra__total">{{ formatoMX(compra.total) }}</p>
                    </header>

                    <ul class="compra__juegos">
                        <li v-for="juego in compra.juegos" :key="juego.gameId" class="compra__juego">
                            <RouterLink :to="{ name: 'juego', params: { gameId: juego.gameId } }" class="compra__enlace">
                                <img class="compra__cover" :src="juego.cover" :alt="juego.title" />
                                <span class="compra__nombre">{{ juego.title }}</span>
                                <span v-if="juego.preventa" class="coleccion__tag">PREVENTA</span>
                            </RouterLink>
                            <span class="compra__precio">{{ juego.price }}</span>
                        </li>
                    </ul>
                </article>
            </div>
            <!-- todavai no hay compras-->
             <div v-else class="coleccion__aviso">
                <p>Aun no has hecho ninguna compra.</p>
                <RouterLink to="/ofertas" class="coleccion__boton">Ver ofertas</RouterLink>
             </div>
         </template>
     </section>
</template>

<style scoped>
.coleccion {
  max-width: 1300px;
  margin: 0 auto;
  padding: 24px 20px 60px;
  font-family: Arial, sans-serif;
  text-align: left;
}
 
.coleccion_ruta {
  margin: 0 0 8px;
  color: #8f98a0;
  font-size: 0.8rem;
}
 
.coleccion__ruta-enlace {
  color: #ffffff;
  text-decoration: none;
}
 
.coleccion__ruta-enlace:hover {
  text-decoration: underline;
}
 
.coleccion__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #2a475e;
}
 
.coleccion__titulo {
  margin: 0 0 6px;
  color: #ffffff;
  font-size: 2rem;
  letter-spacing: 2px;
  text-transform: uppercase;
}
 
.coleccion__text {
  margin: 0;
  color: #8f98a0;
  font-size: 0.95rem;
}
 
.coleccion__aviso {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 24px;
  background: rgba(22, 32, 45, 0.75);
  border: 1px dashed #2a475e;
  border-radius: 6px;
  color: #c7d5e0;
}
 
.coleccion__boton {
  display: inline-block;
  text-decoration: none;
  border: none;
  cursor: pointer;
  background: #1a9fff;
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 10px 18px;
  border-radius: 3px;
  transition: background 0.2s ease;
}
 
.coleccion__boton:hover {
  background: #4db5ff;
}
 
.coleccion__tag {
  padding: 2px 8px;
  border-radius: 3px;
  background: #66c0f4;
  color: #0f141c;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}
 
/* Total gastado */
.resumen {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
 
.resumen__etiqueta {
  color: #8f98a0;
  font-size: 0.75rem;
  letter-spacing: 1px;
  text-transform: uppercase;
}
 
.resumen__monto {
  color: #beee11;
  font-size: 1.4rem;
  font-weight: 700;
}
 
/* column-reverse: la compra más reciente se ve arriba (las compras se guardan en orden con push) */
.historial__lista {
  display: flex;
  flex-direction: column-reverse;
  gap: 18px;
}
 
/* Cada compra es una tarjeta */
.compra {
  background: rgba(22, 32, 45, 0.8);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
  overflow: hidden;
}
 
.compra__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
  background: linear-gradient(90deg, #0e141b, rgba(14, 20, 27, 0.4));
  border-bottom: 1px solid #2a475e;
}
 
.compra__numero {
  margin: 0;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
}
 
.compra__fecha {
  margin: 2px 0 0;
  color: #8f98a0;
  font-size: 0.8rem;
}
 
.compra__total {
  margin: 0;
  color: #beee11;
  font-size: 1.1rem;
  font-weight: 700;
}
 
.compra__juegos {
  margin: 0;
  padding: 0;
  list-style: none;
}
 
.compra__juego {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 18px;
  transition: background 0.15s ease;
}
 
.compra__juego + .compra__juego {
  border-top: 1px solid rgba(42, 71, 94, 0.6);
}
 
.compra__juego:hover {
  background: rgba(42, 71, 94, 0.35);
}
 
.compra__enlace {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
}
 
.compra__cover {
  width: 120px;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  border-radius: 3px;
}
 
.compra__nombre {
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
}
 
.compra__precio {
  color: #c7d5e0;
  font-size: 0.9rem;
}
 
@media (max-width: 600px) {
  .coleccion__titulo {
    font-size: 1.5rem;
  }
 
  .compra__cover {
    width: 80px;
  }
}
</style>