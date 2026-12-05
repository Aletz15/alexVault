<script setup lang="ts">
// Destacados del inicio: imagen grande + tarjeta con capturas y precio.
// Todo el bloque es un enlace al detalle del juego. Los puntitos y las flechas cambian de juego.
import { ref, computed } from 'vue'
import FlechaCarrusel from '../FlechaCarrusel.vue'
import PrecioCaja from '../PrecioCaja.vue'

const props = defineProps<{
  games: any[]
}>()

// Cuál juego se está viendo
const activo = ref(0)
const juego = computed(() => props.games[activo.value])

// Captura que se ve en grande al pasar el mouse por una miniatura (null = se ve la portada)
const imagenGrande = ref<string | null>(null)

// Imagen que se muestra en grande: la captura elegida o, si no hay, la portada
const imagenActual = computed(() => imagenGrande.value ?? juego.value.cover)

function verJuego(indice: number) {
  activo.value = indice
  imagenGrande.value = null
}

// Flechas: pasan al juego anterior / siguiente (al llegar al final vuelve a empezar)
function anterior() {
  activo.value = (activo.value - 1 + props.games.length) % props.games.length
  imagenGrande.value = null
}

function siguiente() {
  activo.value = (activo.value + 1) % props.games.length
  imagenGrande.value = null
}
</script>

<template>
  <section class="featured">
    <h2 class="featured__heading">Destacados</h2>

    <div class="featured__stage">
      <!-- Todo el bloque lleva al detalle del juego (ruta /juego/:gameId) -->
      <RouterLink :to="{ name: 'juego', params: { gameId: juego.id } }" class="featured__box">
        <div class="featured__media">
          <!-- Fondo borroso con la misma imagen: rellena los lados cuando la imagen no ocupa todo el espacio -->
          <div
            class="featured__backdrop"
            :style="{ backgroundImage: `url(${imagenActual})` }"
          ></div>
          <img class="featured__cover" :src="imagenActual" :alt="juego.title" />
        </div>

        <div class="featured__panel">
          <h3 class="featured__title">{{ juego.title }}</h3>

          <!-- Al pasar el mouse por una miniatura se ve en grande; al salir vuelve la portada -->
          <div class="featured__shots" @mouseleave="imagenGrande = null">
            <img
              v-for="foto in juego.gallery.slice(0, 3)"
              :key="foto"
              class="featured__shot"
              :src="foto"
              :alt="juego.title"
              @mouseover="imagenGrande = foto"
            />
          </div>

          <PrecioCaja
            :price="juego.price"
            :descuento="juego.descuento"
            class="featured__price"
          />
        </div>
      </RouterLink>

      <!-- Flechas fuera del RouterLink para que no abran el detalle -->
      <FlechaCarrusel
        direccion="izquierda"
        class="featured__arrow featured__arrow--left"
        @pasar="anterior"
      />
      <FlechaCarrusel
        direccion="derecha"
        class="featured__arrow featured__arrow--right"
        @pasar="siguiente"
      />
    </div>

    <div class="featured__dots">
      <button
        v-for="(g, indice) in games"
        :key="g.id"
        class="featured__dot"
        :class="{ 'featured__dot--active': indice === activo }"
        :aria-label="`Ver ${g.title}`"
        @click="verJuego(indice)"
      ></button>
    </div>
  </section>
</template>

<style scoped>
.featured {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 20px;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}
 
.featured__heading {
  color: #ffffff;
  font-size: 1.4rem;
  margin: 0 0 14px;
}
 
.featured__stage {
  position: relative;
}
 
/* Las flechas van por fuera del bloque (en el margen de la página) */
.featured__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
}
 
.featured__arrow--left {
  left: -52px;
}
 
.featured__arrow--right {
  right: -52px;
}
 
/* En pantallas angostas no hay margen, así que van encima de los bordes */
@media (max-width: 1400px) {
  .featured__arrow--left {
    left: 8px;
  }
 
  .featured__arrow--right {
    right: 8px;
  }
}
 
.featured__box {
  display: grid;
  text-decoration: none;
  color: inherit;
  grid-template-columns: 2fr 1fr;
  border-radius: 4px;
  overflow: hidden;
}
 
/* 16:9, la misma proporción de las capturas y del reproductor del detalle */
.featured__media {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #0f141c;
}
 
.featured__backdrop {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  filter: blur(20px) brightness(0.6);
  transform: scale(1.15);
}
 
/* contain: la imagen se ve completa, sin recortarse */
.featured__cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
 
.featured__box:hover .featured__panel {
  background: #213347;
}
 
.featured__panel {
  background: #1b2838;
  padding: 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
 
.featured__title {
  margin: 0;
  color: #ffffff;
  font-size: 1.3rem;
}
 
.featured__shots {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
 
.featured__shot {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 3px;
  display: block;
}
 
.featured__price {
  margin-top: auto;
  color: #ffffff;
  font-size: 1.2rem;
  font-weight: 700;
}
 
.featured__dots {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 14px;
}
 
.featured__dot {
  width: 28px;
  height: 6px;
  padding: 0;
  border: none;
  border-radius: 3px;
  background: #2a475e;
  cursor: pointer;
}
 
.featured__dot--active {
  background: #66c0f4;
}
 
/* Celulares: la imagen arriba y la tarjeta debajo (una sola columna) */
@media (max-width: 800px) {
  .featured {
    padding: 0 12px;
  }
 
  .featured__box {
    grid-template-columns: minmax(0, 1fr);
  }
 
  .featured__panel {
    padding: 16px;
  }
 
  .featured__stage .featured__arrow {
    width: 32px;
    height: 52px;
  }
}
</style>
 