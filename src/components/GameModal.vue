<script setup lang="ts">
// Modal del juego: video + ficha, con las pestañas "Acerca de" y "Reseñas" dentro del mismo modal.
// Se abre con abrirModalJuego(id) (usemodaljuego.ts) y App.vue lo muestra con v-if.
// REGLA: ningún modal tiene scroll. El video es lo que se encoge o se estira para que todo quepa.
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getGameById } from '../data/games'
import PrecioDescuento from './PrecioTag.vue'
import { useCarrito } from '../composables/usecarrito'
import { useBiblioteca } from '../composables/usebiblioteca'
import { useWishlist } from '../composables/usewishlist'
import { useSesion } from '../composables/usesesion'
import { useResenas } from '../composables/useresenas'

// id del juego que llega desde App.vue
const props = defineProps<{
  gameId: string
}>()

// evento que le avisa al padre (App.vue) que se cerró
const emit = defineEmits<{
  (x: 'close'): void
}>()

const router = useRouter()
const route = useRoute()
const { agregarAlCarrito, juegoAgregado } = useCarrito()
const { estaEnBiblioteca } = useBiblioteca()
// Lista de deseados: el corazón agrega el juego y si ya estaba lo quita (sin sesión abre el login)
const { alternarWishlist, estaEnWishlist } = useWishlist()
const { authAbierto } = useSesion()
const { resenasDe, promedioDe, estrellas, fechaCorta } = useResenas()

const game = computed(() => getGameById(props.gameId))
const resenas = computed(() => resenasDe(props.gameId))
const promedio = computed(() => promedioDe(props.gameId))

// Pestaña activa dentro del modal. Si el juego no tiene reseñas (próximos lanzamientos) solo hay "Acerca de"
const pestana = ref<'acerca' | 'resenas'>('acerca')

// ---------- Video y fotos ----------
// La lista de miniaturas: primero el video y luego las fotos de la galería (igual que en GameDetails)
const mediaList = computed(() => {
  const lista: { type: 'video' | 'image'; src: string }[] = []
  if (!game.value) return lista

  if (game.value.video) {
    lista.push({ type: 'video', src: game.value.video })
  }
  for (const foto of game.value.gallery) {
    lista.push({ type: 'image', src: foto })
  }
  return lista
})

// Cuál de la lista se ve en grande (0 = el video, que empieza solo al abrir el modal)
const activeIndex = ref(0)

// Si el juego no tiene ni video ni fotos, se ve la portada
const mediaActual = computed(
  () => mediaList.value[activeIndex.value] ?? { type: 'image', src: game.value?.cover ?? '' },
)

const videoRef = ref<HTMLVideoElement | null>(null)
// El video usa autoplay: empieza solo. Si el navegador lo bloquea, se queda el botón grande de play.
// Mientras sea false se ve ese botón; al iniciar, el video ya muestra sus controles
const iniciado = ref(false)

function reproducir() {
  if (!videoRef.value) return
  videoRef.value.play().catch(() => {
    // si el navegador bloquea la reproducción no pasa nada: el usuario puede volver a dar play
  })
}

// ---------- Botones ----------
// Agrega al carrito. El modal NO se cierra: si no hay sesión sale el login encima,
// y si ya hay sesión sale "¡Agregado a tu carrito!" con su botón "Ver mi carrito"
function agregar() {
  agregarAlCarrito(props.gameId)
}

// "Conocer más" cierra el modal y va a la ficha completa del juego (GameDetails)
function conocerMas() {
  emit('close')
  router.push({ name: 'juego', params: { gameId: props.gameId } })
}

// ---------- Cerrar con Escape y bloquear el scroll de la página de atrás ----------
const cerrarRef = ref<HTMLButtonElement | null>(null)
let overflowAnterior = ''
let gutterAnterior = ''

function teclaPresionada(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  // Si el login o "Agregado a tu carrito" están encima, Escape es para ellos, no para este modal
  if (authAbierto.value || juegoAgregado.value) return
  emit('close')
}

onMounted(() => {
  overflowAnterior = document.body.style.overflow
  gutterAnterior = document.documentElement.style.getPropertyValue('scrollbar-gutter')

  const anchoAntes = document.documentElement.clientWidth
  document.body.style.overflow = 'hidden'

  // Si la página tenía barra de scroll, al ocultarla se hace más ancha y todo se corre a la derecha.
  // Solo en ese caso se reserva el lugar de la barra. Si la página es corta y no tenía barra, no se hace nada
  if (document.documentElement.clientWidth > anchoAntes) {
    document.documentElement.style.setProperty('scrollbar-gutter', 'stable')
  }

  window.addEventListener('keydown', teclaPresionada)
  cerrarRef.value?.focus()
})

onBeforeUnmount(() => {
  document.body.style.overflow = overflowAnterior
  document.documentElement.style.setProperty('scrollbar-gutter', gutterAnterior)
  window.removeEventListener('keydown', teclaPresionada)
})

// Si cambia la ruta (por ejemplo "Ver mi carrito") el modal se cierra solo
watch(
  () => route.fullPath,
  () => emit('close'),
)
</script>

<template>
  <!-- clic fuera del modal lo cierra -->
  <div class="gm-backdrop" @click.self="emit('close')">
    <section v-if="game" class="gm" role="dialog" aria-modal="true" :aria-label="game.title">
      <header class="gm__header">
        <h2 class="gm__title">{{ game.title }}</h2>
        <div class="gm__header-botones">
          <!-- Si ya lo compraste no tiene sentido desearlo -->
          <button
            v-if="!estaEnBiblioteca(game.id)"
            class="gm__wish"
            :class="{ 'gm__wish--on': estaEnWishlist(game.id) }"
            :aria-label="estaEnWishlist(game.id) ? 'Quitar de tu lista de deseados' : 'Añadir a tu lista de deseados'"
            :title="estaEnWishlist(game.id) ? 'En tu lista de deseados' : 'Añadir a tu lista de deseados'"
            @click="alternarWishlist(game.id)"
          >
            {{ estaEnWishlist(game.id) ? '♥' : '♡' }}
          </button>
          <button ref="cerrarRef" class="gm__close" aria-label="Cerrar" @click="emit('close')">
            &times;
          </button>
        </div>
      </header>

      <div class="gm__body">
        <!-- Izquierda: video, pestañas y su contenido -->
        <div class="gm__left">
          <div class="gm__player">
            <template v-if="mediaActual.type === 'video'">
              <video
                ref="videoRef"
                class="gm__media"
                :src="mediaActual.src"
                :poster="game.cover"
                :controls="iniciado"
                autoplay
                preload="auto"
                playsinline
                loop
                @play="iniciado = true"
              ></video>
              <button
                v-if="!iniciado"
                class="gm__play"
                aria-label="Reproducir video"
                @click="reproducir"
              >
                &#9654;
              </button>
            </template>

            <!-- Foto de la galería (o la portada si no hay nada más) -->
            <img v-else class="gm__media" :src="mediaActual.src" :alt="game.title" />
          </div>

          <!-- Miniaturas: el video y las fotos. Clic en una para verla en grande -->
          <div v-if="mediaList.length > 1" class="gm__thumbs">
            <button
              v-for="(item, index) in mediaList"
              :key="item.src"
              class="gm__thumb"
              :class="{ 'gm__thumb--activa': index === activeIndex }"
              :aria-label="item.type === 'video' ? 'Ver el video' : `Ver foto ${index}`"
              @click="activeIndex = index"
            >
              <span v-if="item.type === 'video'" class="gm__thumb-play">&#9654;</span>
              <img :src="item.type === 'video' ? game.cover : item.src" :alt="game.title" />
            </button>
          </div>

          <div class="gm__tabs">
            <div class="gm__tabs-botones" role="tablist">
              <button
                class="gm__tab"
                :class="{ 'gm__tab--activa': pestana === 'acerca' }"
                role="tab"
                :aria-selected="pestana === 'acerca'"
                @click="pestana = 'acerca'"
              >
                Acerca de
              </button>
              <button
                v-if="resenas.length > 0"
                class="gm__tab"
                :class="{ 'gm__tab--activa': pestana === 'resenas' }"
                role="tab"
                :aria-selected="pestana === 'resenas'"
                @click="pestana = 'resenas'"
              >
                Reseñas
              </button>
            </div>

            <span v-if="resenas.length > 0" class="gm__rating">
              <span class="gm__rating-estrellas">{{ estrellas(promedio) }}</span>
              {{ promedio.toFixed(1) }} · {{ resenas.length }} reseñas
            </span>
          </div>

          <!-- Alto fijo: al cambiar de pestaña el modal no se mueve ni genera scroll -->
          <div class="gm__panel">
            <ul v-if="pestana === 'acerca'" class="gm__features">
              <li v-for="feature in game.features" :key="feature">{{ feature }}</li>
            </ul>

            <ul v-else class="gm__resenas">
              <li v-for="resena in resenas" :key="resena.id" class="gm__resena">
                <div class="gm__resena-cabecera">
                  <span class="gm__resena-usuario">{{ resena.usuario }}</span>
                  <span class="gm__resena-estrellas">{{ estrellas(resena.estrellas) }}</span>
                </div>
                <p class="gm__resena-fecha">{{ fechaCorta(resena.fecha) }}</p>
                <p class="gm__resena-texto">{{ resena.comentario }}</p>
              </li>
            </ul>
          </div>
        </div>

        <!-- Derecha: la ficha del juego (la "cintilla" de lado) -->
        <aside class="gm__right">
          <img class="gm__cover" :src="game.cover" :alt="game.title" />

          <p class="gm__tagline">{{ game.tagline }}</p>
          <p class="gm__description">{{ game.description }}</p>

          <dl class="gm__facts">
            <dt>Fecha de lanzamiento</dt>
            <dd>{{ game.releaseDate }}</dd>
            <dt>Desarrollador</dt>
            <dd>{{ game.developer }}</dd>
            <dt>Editor</dt>
            <dd>{{ game.publisher }}</dd>
          </dl>

          <div class="gm__tags">
            <span v-for="tag in game.tags" :key="tag" class="gm__tag">{{ tag }}</span>
          </div>

          <PrecioDescuento :price="game.price" :descuento="game.descuento" caja class="gm__price" />

          <!-- Creadores de contenido (youtuber destacado). Si el juego no tiene, no aparece -->
          <div v-if="game.influencers && game.influencers.length" class="gm__creators">
            <p class="gm__creators-label">Creadores de contenido</p>
            <ul class="gm__influencers">
              <li v-for="influencer in game.influencers" :key="influencer.name + influencer.url">
                <a
                  :href="influencer.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="influencer-chip"
                  :class="`influencer-chip--${influencer.platform.toLowerCase()}`"
                >
                  <span class="influencer-chip__platform">
                    <img
                      v-if="influencer.platform.toLowerCase() === 'youtube'"
                      src="/icons/youtubeicon.png"
                      alt="YouTube"
                      class="influencer-chip__icon"
                    />
                    <template v-else>{{ influencer.platform }}</template>
                  </span>
                  <span class="influencer-chip__name">{{ influencer.name }}</span>
                </a>
              </li>
            </ul>
          </div>

          <div class="gm__actions">
            <button class="gm__btn gm__btn--mas" @click="conocerMas">Conocer más</button>

            <!-- Si ya lo compraste no se vuelve a vender (igual que en GameDetails) -->
            <p v-if="estaEnBiblioteca(game.id)" class="gm__owned">&#10003; Ya está en tu biblioteca</p>
            <button v-else class="gm__btn gm__btn--carrito" @click="agregar">
              {{ game.esProximo ? 'Reservar en preventa' : 'Agregar al carrito' }}
            </button>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* z-index 45: arriba del menú y del chat (40), debajo del login y de "Agregado a tu carrito" (50) */
.gm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 45;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.72);
}

/* El alto sale del backdrop (height: 100%), no de vh: así también cuadra con el zoom de App.vue */
.gm {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1200px;
  height: 100%;
  max-height: 800px;
  overflow: hidden;
  background: linear-gradient(160deg, #1e3148 0%, #131c29 100%);
  border: 1px solid #2a475e;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.65);
  color: #c7d5e0;
  font-family: Arial, sans-serif;
  text-align: left;
  animation: gm-entra 0.18s ease-out;
}

@keyframes gm-entra {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.gm__header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  border-bottom: 1px solid rgba(102, 192, 244, 0.12);
}

.gm__title {
  margin: 0;
  color: #ffffff;
  font-size: 1.15rem;
  font-weight: 700;
}

.gm__header-botones {
  display: flex;
  align-items: center;
  gap: 14px;
}

/* Corazón vacío: contorno rosado. Al apretarlo se llena (♥) con un rosa más fuerte */
.gm__wish {
  background: none;
  border: none;
  color: #f4a6b8;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
}

.gm__wish:hover {
  color: #ffd0da;
}

.gm__wish--on,
.gm__wish--on:hover {
  color: #f06a7a;
}

.gm__close {
  background: none;
  border: none;
  color: #8f98a0;
  font-size: 1.9rem;
  line-height: 1;
  cursor: pointer;
}

.gm__close:hover {
  color: #ffffff;
}

/* Dos columnas. minmax(0, 1fr) en las filas obliga a la fila a respetar el alto del modal */
.gm__body {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  gap: 22px;
  padding: 18px 22px 22px;
}

/* ---------- Izquierda ---------- */
.gm__left {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 0;
}

/* El video toma TODO el alto que sobra: es lo único que se ajusta */
.gm__player {
  position: relative;
  flex: 1 1 0;
  min-height: 140px;
  overflow: hidden;
  background: radial-gradient(circle at center, #34445c 0%, #0d121b 75%);
  border-radius: 8px;
}

.gm__media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  background: #000;
}

.gm__play {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 80px;
  height: 80px;
  transform: translate(-50%, -50%);
  padding-left: 6px;
  border: none;
  border-radius: 50%;
  background: rgba(240, 242, 245, 0.92);
  color: #0b1018;
  font-size: 1.8rem;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}

.gm__play:hover {
  background: #ffffff;
  transform: translate(-50%, -50%) scale(1.06);
}

.gm__thumbs {
  flex: none;
  display: flex;
  gap: 8px;
}

.gm__thumb {
  position: relative;
  flex: 0 0 96px;
  height: 54px;
  padding: 0;
  overflow: hidden;
  background: #000;
  border: 2px solid transparent;
  border-radius: 4px;
  cursor: pointer;
}

.gm__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0.7;
}

.gm__thumb:hover img,
.gm__thumb--activa img {
  opacity: 1;
}

.gm__thumb--activa {
  border-color: #66c0f4;
}

.gm__thumb-play {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
  color: #ffffff;
  font-size: 0.8rem;
}

.gm__tabs {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.gm__tabs-botones {
  display: flex;
  gap: 8px;
}

.gm__tab {
  padding: 8px 18px;
  border: 1px solid #2a475e;
  border-radius: 6px;
  background: none;
  color: #8f98a0;
  font-family: Arial, sans-serif;
  font-size: 0.9rem;
  cursor: pointer;
}

.gm__tab:hover {
  color: #ffffff;
  border-color: #66c0f4;
}

.gm__tab--activa {
  background: #1a9fff;
  border-color: #1a9fff;
  color: #08121c;
  font-weight: 700;
}

.gm__tab--activa:hover {
  color: #08121c;
}

.gm__rating {
  color: #8f98a0;
  font-size: 0.8rem;
  white-space: nowrap;
}

.gm__rating-estrellas {
  color: #f0ad4e;
  font-size: 0.95rem;
}

/* Alto fijo y overflow hidden: aquí nunca aparece scroll */
.gm__panel {
  flex: none;
  height: 164px;
  overflow: hidden;
}

.gm__features {
  margin: 0;
  padding-left: 20px;
  display: grid;
  gap: 5px;
  list-style: disc;
  font-size: 0.88rem;
  line-height: 1.3;
}

.gm__resenas {
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.gm__resena {
  min-width: 0;
  overflow: hidden;
  padding: 12px;
  background: rgba(13, 18, 27, 0.7);
  border: 1px solid #2a475e;
  border-radius: 8px;
}

.gm__resena-cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.gm__resena-usuario {
  overflow: hidden;
  color: #66c0f4;
  font-size: 0.85rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gm__resena-estrellas {
  color: #f0ad4e;
  font-size: 0.75rem;
  white-space: nowrap;
}

.gm__resena-fecha {
  margin: 3px 0 8px;
  color: #8f98a0;
  font-size: 0.7rem;
}

.gm__resena-texto {
  margin: 0;
  font-size: 0.84rem;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  overflow: hidden;
}

/* ---------- Derecha ---------- */
.gm__right {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

/* La portada se puede achicar si la pantalla es baja */
.gm__cover {
  flex: 0 1 auto;
  width: 100%;
  aspect-ratio: 460 / 215;
  min-height: 60px;
  object-fit: cover;
  display: block;
  border-radius: 8px;
}

.gm__tagline {
  margin: 0;
  color: #67c1f5;
  font-style: italic;
}

.gm__description {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

.gm__facts {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 3px 10px;
  margin: 0;
  font-size: 0.8rem;
}

.gm__facts dt {
  color: #8f98a0;
}

.gm__facts dd {
  margin: 0;
  color: #ffffff;
  font-weight: 700;
  text-align: right;
}

/* Cada etiqueta tiene alto fijo (1.7rem) y el contenedor deja ver máximo 2 filas completas:
   si hay más etiquetas, las que no caben se esconden enteras en vez de verse cortadas a la mitad */
.gm__tags {
  flex: none;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-height: calc(2 * 1.7rem + 6px);
  overflow: hidden;
}

.gm__tag {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  height: 1.7rem;
  padding: 0 8px;
  overflow: hidden;
  background: rgba(103, 193, 245, 0.15);
  border: 1px solid rgba(103, 193, 245, 0.25);
  border-radius: 4px;
  color: #8fd0f7;
  font-size: 0.75rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* El precio ocupa todo el ancho; :deep porque la caja oscura es parte de PrecioTag.vue */
.gm__price {
  display: flex;
  border-radius: 4px;
  overflow: hidden;
  font-size: 1.05rem;
  font-weight: 700;
}

.gm__price :deep(.precio__textos) {
  flex: 1;
  justify-content: center;
}

/* Creadores de contenido: mismo estilo que en GameDetails */
.gm__creators {
  padding: 10px 12px;
  background: #101a26;
  border-radius: 6px;
}

.gm__creators-label {
  margin: 0 0 8px;
  color: #8f98a0;
  font-size: 0.78rem;
}

.gm__influencers {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-height: 76px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
}

.influencer-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  background: #2a2f3a;
  color: #ffffff;
  font-size: 0.82rem;
  text-decoration: none;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.influencer-chip:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
}

.influencer-chip__platform {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  opacity: 0.85;
}

.influencer-chip__icon {
  width: 16px;
  height: auto;
  display: block;
}

.influencer-chip__name {
  font-weight: 500;
}

.influencer-chip--youtube {
  background: #350a0a80;
}

.influencer-chip--twitch {
  background: #6441a5;
}

.influencer-chip--tiktok {
  background: #000000;
}

/* Los botones siempre quedan abajo de la ficha */
.gm__actions {
  margin-top: auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.gm__btn {
  padding: 13px 8px;
  border: none;
  border-radius: 6px;
  font-family: Arial, sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
}

.gm__btn:hover {
  filter: brightness(1.12);
}

.gm__btn--mas {
  background: linear-gradient(135deg, #1a9fff, #66c0f4);
  color: #08121c;
}

.gm__btn--carrito {
  background: linear-gradient(135deg, #5ba32b, #7bc43f);
  color: #ffffff;
}

.gm__owned {
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: rgba(164, 208, 7, 0.12);
  color: #a4d007;
  font-size: 0.9rem;
  font-weight: 700;
  text-align: center;
}

.gm__close:focus-visible,
.gm__wish:focus-visible,
.gm__play:focus-visible,
.gm__thumb:focus-visible,
.gm__tab:focus-visible,
.gm__btn:focus-visible {
  outline: 2px solid #66c0f4;
  outline-offset: 2px;
}

/* Pantallas bajas SIN zoom (celular de lado, tablet): se quita lo menos importante para no hacer scroll.
   Solo hasta 1024px de ancho: arriba de eso App.vue escala la página con zoom y el alto real engaña
   (una laptop de 630px de alto en realidad tiene espacio de sobra para la modal completa) */
@media (max-height: 640px) and (max-width: 1024px) {
  .gm__cover,
  .gm__description,
  .gm__creators,
  .gm__thumbs {
    display: none;
  }
}

/* Celular: una sola columna. La ficha completa queda en "Conocer más" */
@media (max-width: 820px) {
  .gm-backdrop {
    padding: 10px;
  }

  .gm__header {
    padding: 10px 14px;
  }

  .gm__body {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
    gap: 12px;
    padding: 12px 14px 14px;
  }

  .gm__player {
    min-height: 110px;
  }

  .gm__play {
    width: 60px;
    height: 60px;
    font-size: 1.4rem;
  }

  .gm__tab {
    padding: 6px 12px;
    font-size: 0.8rem;
  }

  .gm__panel {
    height: 96px;
  }

  .gm__features li:nth-child(n + 4) {
    display: none;
  }

  .gm__resenas {
    grid-template-columns: minmax(0, 1fr);
  }

  .gm__resena:nth-child(n + 2) {
    display: none;
  }

  .gm__cover,
  .gm__tagline,
  .gm__description,
  .gm__facts,
  .gm__tags,
  .gm__creators,
  .gm__thumbs {
    display: none;
  }

  .gm__actions {
    margin-top: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gm {
    animation: none;
  }

  .gm__play {
    transition: none;
  }
}
</style>