<script setup lang="ts">
// Catálogo en mosaico: portadas pegadas de distintos tamaños.
// Al pasar el mouse sobre una portada salen "Agregar al carrito" y "Ver más".
// Un clic en cualquier parte de la portada, o en "Ver más", abre el modal con video y ficha (GameModal.vue).
import resenasJson from '../data/resenas.json'
import type { Resena } from '../interfaces/resena.interface'
import { games as todosLosJuegos } from '../data/games'
import { useCarrito } from '../composables/usecarrito'
import { useModalJuego } from '../composables/usemodaljuego'
import PrecioDescuento from './PrecioTag.vue'

// El tipo de un juego, sacado de la lista de games.ts
type Juego = (typeof todosLosJuegos)[number]

const props = defineProps<{
  title: string
  games: Juego[]
  backgroundImage: string
  titleFont: string
}>()

const { agregarAlCarrito } = useCarrito()
// abre el modal del juego (App.vue es quien lo dibuja)
const { abrirModalJuego } = useModalJuego()

const formas = ['grande', 'normal', 'normal', 'ancho', 'ancho', 'ancho']

function formaDe(indice: number): string {
  const total = props.games.length

  if (total === 3) return ['grande', 'ancho', 'ancho'][indice]
  if (total === 4) return ['grande', 'normal', 'normal', 'ancho'][indice]
  if (total === 5) return ['grande', 'normal', 'normal', 'normal', 'normal'][indice]

  return formas[indice % formas.length]
}

// ---------- Reseñas: promedio de estrellas de cada juego (salen de resenas.json) ----------
const resenas = resenasJson as Resena[]

function resenasDe(juegoId: string): Resena[] {
  return resenas.filter((r) => r.juegoId === juegoId)
}

function promedioDe(juegoId: string): number {
  const lista = resenasDe(juegoId)
  if (lista.length === 0) return 0

  let suma = 0
  for (const resena of lista) {
    suma = suma + resena.estrellas
  }
  return suma / lista.length
}

// 4.3 -> '★★★★☆'
function estrellas(promedio: number): string {
  const llenas = Math.round(promedio)
  return '★'.repeat(llenas) + '☆'.repeat(5 - llenas)
}
</script>

<template>
  <section class="catalogo">
    <!-- Fondo de la categoría (el mismo que tenía el carrusel) -->
    <div class="catalogo__backdrop" :style="{ backgroundImage: `url(${backgroundImage})` }"></div>

    <div class="catalogo__inner">
      <h1 class="catalogo__title" :style="{ fontFamily: titleFont }">{{ title }}</h1>

      <div class="mosaico">
        <article
          v-for="(game, indice) in games"
          :key="game.id"
          class="tile"
          :class="`tile--${formaDe(indice)}`"
        >
          <div class="tile__img" :style="{ backgroundImage: `url(${game.cover})` }"></div>

          <!-- Boton invisible que cubre toda la portada: un clic en cualquier parte abre el modal del juego -->
          <button
            type="button"
            class="tile__link"
            :aria-label="`Ver ${game.title}`"
            @click="abrirModalJuego(game.id)"
          ></button>

          <!-- Acciones: solo se ven al pasar el mouse -->
          <div class="tile__acciones">
            <span class="tile__nombre">{{ game.title }}</span>
            <button class="tile__btn tile__btn--carrito" @click="agregarAlCarrito(game.id)">
              Agregar al carrito
            </button>
            <button class="tile__btn tile__btn--mas" @click="abrirModalJuego(game.id)">
              Ver más
            </button>
          </div>

          <!-- Estrellas y precio, siempre visibles abajo -->
          <div class="tile__pie">
            <span v-if="resenasDe(game.id).length > 0" class="tile__estrellas">
              {{ estrellas(promedioDe(game.id)) }} {{ promedioDe(game.id).toFixed(1) }}
            </span>
            <PrecioDescuento
              :price="game.price"
              :descuento="game.descuento"
              compacto
              caja
              class="tile__precio"
            />
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.catalogo {
  position: relative;
  z-index: 0;
  overflow: hidden;
  color: #c7d5e0;
  font-family: Arial, sans-serif;
  min-height: 88.9svh;
}

.catalogo__inner {
  position: relative;
  z-index: 1;
  max-width: 1300px;
  margin: 0 auto;
  padding: 100px 20px 60px;
}

.catalogo__backdrop {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-size: cover;
  background-position: center 50%;
  background-attachment: fixed;
  filter: blur(5px) brightness(0.45) saturate(1.3);
  transform: scale(1.15);
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) 80%, rgba(0, 0, 0, 0) 100%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 1) 80%, rgba(0, 0, 0, 0) 100%);
}

.catalogo__title {
  text-align: center;
  font-size: 3rem;
  letter-spacing: 6px;
  margin: 0 0 48px;
  color: #ffffff;
}

/* El mosaico: 4 columnas; dense rellena los huecos que dejan las portadas grandes */
.mosaico {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 170px;
  grid-auto-flow: dense;
  gap: 6px;
}

.tile {
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  background: #0f141c;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
  transition: box-shadow 0.25s ease;
}

.tile:hover {
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.6);
}

/* Tamaños de las portadas */
.tile--grande {
  grid-column: span 2;
  grid-row: span 2;
}

.tile--ancho {
  grid-column: span 2;
}

.tile__img {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transition: transform 0.4s ease;
}

.tile:hover .tile__img {
  transform: scale(1.06);
}

.tile__link {
  position: absolute;
  inset: 0;
  z-index: 1;
  /* ahora es un <button>: se le quita el estilo del navegador para que siga siendo invisible */
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

/* Capa oscura con los botones: deja pasar el clic al link, solo los botones lo reciben */
.tile__acciones {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  /* padding abajo: deja libre el lugar de las estrellas y el precio para que los botones no se tapen */
  padding: 10px 10px 46px;
  box-sizing: border-box;
  background: rgba(11, 16, 24, 0.82);
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.tile:hover .tile__acciones,
.tile:focus-within .tile__acciones {
  opacity: 1;
}

/* En las portadas chicas el nombre no cabe junto a los botones (ya se lee en la portada) */
.tile--normal .tile__nombre {
  display: none;
}

.tile__nombre {
  margin-bottom: 6px;
  padding: 0 12px;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  text-align: center;
}

.tile__btn {
  width: 160px;
  box-sizing: border-box;
  padding: 8px;
  border: none;
  border-radius: 6px;
  font-family: Arial, sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
  /* Sin hover los botones no reciben clics (así no se agrega nada por accidente) */
  pointer-events: none;
}

.tile:hover .tile__btn,
.tile:focus-within .tile__btn {
  pointer-events: auto;
}

.tile__btn--carrito {
  background: linear-gradient(135deg, #5ba32b, #7bc43f);
  color: #ffffff;
}

.tile__btn--mas {
  background: none;
  border: 1px solid #66c0f4;
  color: #66c0f4;
}

.tile__btn:hover {
  filter: brightness(1.15);
}

/* Estrellas (izquierda) y precio (derecha) en cajitas propias: no tapan el título de la portada */
.tile__pie {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 8px;
  z-index: 3;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  pointer-events: none;
}

.tile__estrellas {
  padding: 4px 8px;
  background: rgba(11, 16, 24, 0.85);
  border-radius: 4px;
  color: #f0ad4e;
  font-size: 0.75rem;
}

.tile__precio {
  font-size: 0.78rem;
  border-radius: 4px;
  overflow: hidden;
}

/* Tablet: 2 columnas */
@media (max-width: 900px) {
  .mosaico {
    grid-template-columns: repeat(2, 1fr);
  }

  .tile--grande,
  .tile--ancho {
    grid-column: span 2;
  }
}

/* Celular: 1 columna */
@media (max-width: 600px) {
  .mosaico {
    grid-template-columns: 1fr;
  }

  .tile--grande,
  .tile--ancho {
    grid-column: span 1;
  }

  .tile--grande {
    grid-row: span 1;
  }
}
</style>