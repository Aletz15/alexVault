<script setup lang="ts">
// Vista de detalles proximos lanzamientos + miniaturas
// características e influencers
import { ref } from 'vue'
import { getGameById, games } from '../data/games'
import { categories } from '../data/categories'
import RecommendedGames from './RecommendedGames.vue'
import PrecioDescuento from './PrecioTag.vue'
import { useCarrito } from '../composables/usecarrito'
import { useBiblioteca } from '../composables/usebiblioteca'
import { useWishlist } from '../composables/usewishlist'
import ResenasJuego from './ResenasJuego.vue'
import type { Evento } from '../interfaces/evento.interface'
import { useEventos } from '../composables/useeventos'
import { useAsistencia } from '../composables/useasistencia'
import { useSesion } from '../composables/usesesion'
import { colores, nombres, tiposConAsistencia, diaMes, hoy } from '../data/calendario'
import { getFichaById } from '../data/fichatecnica'

// gameId llega desde la ruta /juego/:gameId (en el router tiene props: true)
//y del calendario tambien
const props = defineProps(['gameId', 'calendario'])

const { agregarAlCarrito: agregar } = useCarrito()
// Biblioteca
const { estaEnBiblioteca } = useBiblioteca()
// Lista de deseados
const { alternarWishlist, estaEnWishlist } = useWishlist()

// Ficha técnica (plataformas, idiomas y requisitos) de este juego, sale de data/fichatecnica.ts
const ficha = getFichaById(props.gameId)
const requisitos = ficha?.requisitos

// Las filas de la tabla de requisitos: la llave de cada requisito y el nombre que se ve
const filasRequisitos = [
  { clave: 'so', etiqueta: 'Sistema operativo' },
  { clave: 'procesador', etiqueta: 'Procesador' },
  { clave: 'memoria', etiqueta: 'Memoria' },
  { clave: 'grafica', etiqueta: 'Gráficos' },
  { clave: 'almacenamiento', etiqueta: 'Almacenamiento' },
] as const

// Eventos de este juego (salen de eventos.json por el juegoId), del más cercano al más lejano
const { eventos } = useEventos()
const eventosDelJuego = eventos.value
  .filter((e) => e.juegoId === props.gameId)
  .sort((a, b) => a.fecha.localeCompare(b.fecha))

// Asistencia: igual que en el calendario, pero aquí puedes ser invitado, así que sin sesión se abre el login
const { asistire, alternarAsistencia } = useAsistencia()
const { usuarioActual, mensajeAuth, authAbierto } = useSesion()

function asistir(eventoId: number) {
  if (!usuarioActual.value) {
    mensajeAuth.value = 'Inicia sesión para registrar tu asistencia a eventos'
    authAbierto.value = true
    return
  }
  alternarAsistencia(eventoId)
}

// '30 de octubre', o '30 de octubre al 2 de noviembre' si dura varios días
function cuando(evento: Evento): string {
  if (evento.fechaFin > evento.fecha) {
    return `${diaMes(evento.fecha)} al ${diaMes(evento.fechaFin)}`
  }
  return diaMes(evento.fecha)
}

//de estar al calendario al juego y devuelta


// busca el juego usando el id que le llego
const game = getGameById(props.gameId)

//juegos proximos a salir no se puede comprar solo preventa/dato vienede games
const esProximo = game?.esProximo

// categoría del juego para el breadcrumb (los próximos lanzamientos no tienen categoría de la tienda)
const categoria = categories.find((c) => c.id === game?.category)

// juegos similares: los de la misma categoría, sin contar el mismo juego
const similares = games.filter((g) => g.category === game?.category && g.id !== game?.id)

//la lista de miniaturas primero el video y luego las fotos
const mediaList: { type: string; src: string }[] = []
if (game) {
  if (game.video) {
    mediaList.push({ type: 'video', src: game.video })
  }
  for (const foto of game.gallery) {
    mediaList.push({ type: 'image', src: foto })
  }
}

const activeIndex = ref(0)

function verMedia(indice: number) {
  activeIndex.value = indice
}

//agrega el juego al carrito (si no hay sesion, avisa que debe iniciar)
function agregarAlCarrito(){
  agregar(props.gameId)
}

</script>

<template>
  <div v-if="game" class="detail-page">
    <!-- Imagen de fondo desvanecida, como en Steam -->
    <div class="detail-page__backdrop" :style="{ backgroundImage: `url(${game.cover})` }"></div>

    <section class="detail">
      <!-- Vuelve a la categoría y al mismo juego del carrusel (los próximos lanzamientos no tienen categoría) -->
      <RouterLink v-if="calendario === 'calendario'" to="/calendario" class="detail__back">
        &#8592; Volver al calendario</RouterLink>
      <RouterLink
        v-else-if="categoria"
        :to="{ name: 'categoriaJuego', params: { categoriaId: categoria.id, juegoId: game.id } }"
        class="detail__back"
      >
        &#8592; Volver al catalogo
      </RouterLink>
      <RouterLink v-else to="/categorias" class="detail__back">&#8592; Volver al catálogo</RouterLink>

      <p class="detail__breadcrumb">
        <RouterLink to="/categorias" class="detail__crumb">Todos los juegos</RouterLink> &gt;
        <RouterLink
          v-if="categoria"
          :to="{ name: 'categoria', params: { categoriaId: categoria.id } }"
          class="detail__crumb"
        >
          {{ categoria.title }}
        </RouterLink>
        <span v-else>Proximamente</span>
        &gt; {{ game.title }}
      </p>
      <h1 class="detail__title">{{ game.title }}</h1>

      <div class="detail__main">
        <!-- reproductor grande yminiaturas -->
        <div class="detail__gallery">
          <div class="detail__player">
            <video
              v-if="mediaList[activeIndex].type === 'video'"
              class="detail__player-media"
              :src="mediaList[activeIndex].src"
              controls
              autoplay
              unmuted
              loop
            ></video>
            <img
              v-else
              class="detail__player-media"
              :src="mediaList[activeIndex].src"
              :alt="game.title"
            />
          </div>

          <div class="detail__thumbs">
            <button
              v-for="(item, index) in mediaList"
              :key="item.src"
              class="detail__thumb"
              :class="{ 'detail__thumb--active': index === activeIndex }"
              @click="verMedia(index)"
            >
              <span v-if="item.type === 'video'" class="detail__thumb-play">&#9654;</span>
              <img :src="item.type === 'video' ? game.cover : item.src" :alt="game.title" />
            </button>
          </div>
        </div>

        <!-- tarjeta del juego -->
        <aside class="detail__sidebar">
          <img class="detail__cover" :src="game.cover" :alt="game.title" />

          <p class="detail__tagline">{{ game.tagline }}</p>
          <p class="detail__description">{{ game.description }}</p>

          <dl class="detail__facts">
            <dt>Fecha de lanzamiento:</dt>
            <dd>{{ game.releaseDate }}</dd>
            <dt>Desarrollador:</dt>
            <dd>{{ game.developer }}</dd>
            <dt>Editor:</dt>
            <dd>{{ game.publisher }}</dd>
          </dl>

          <div class="detail__tags">
            <span v-for="tag in game.tags" :key="tag" class="detail__tag">{{ tag }}</span>
          </div>

          <div class="detail__price">
              <PrecioDescuento :price="game.price" 
              :descuento="game.descuento" 
              caja />
            </div>

          <!-- carrito preventa -->
          <!--Biblioteca: si ya lo compraste no se vuelve a vender -->
          <p v-if="estaEnBiblioteca(gameId)" class="detail__owned">&#10003; Ya está en tu biblioteca</p>
          <button v-else class="detail__buy" @click="agregarAlCarrito">
            {{ esProximo ? 'Reservar en preventa' : 'Añadir al carrito'}}
          </button>

          <!--Lista de deseados-->
          <button
            class="detail__wish"
            :class="{ 'detail__wish--on': estaEnWishlist(gameId) }"
            @click="alternarWishlist(gameId)"
          >
            {{ estaEnWishlist(gameId) ? '♥ En tu lista de deseados' : '♡ Añadir a tu lista de deseados' }}
          </button>
        </aside>
      </div>

      <!-- Abajo: "Acerca de este juego" a la izquierda y los creadores de contenido a la derecha -->
      <div class="detail__lower">
        <div class="detail__section">
          <h2>Acerca de este juego</h2>
          <ul class="detail__features">
            <li v-for="feature in game.features" :key="feature">{{ feature }}</li>
          </ul>
        </div>

        <!-- Si no hay creador de contenido, pues no aparece-->
        <aside v-if="game.influencers && game.influencers.length" class="detail__creators">
          <p class="detail__creators-label">Creadores de contenido</p>
          <ul class="detail__influencers">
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
        </aside>
      </div>

      <!-- Ficha técnica: requisitos, plataformas e idiomas (salen de data/fichatecnica.ts por el id del juego) -->
      <div v-if="ficha" class="detail__section detail__ficha">
        <h2>Ficha técnica</h2>

        <div class="ficha">
          <!-- Los juegos de consola no tienen requisitos de PC, así que esta tabla no aparece -->
          <table v-if="requisitos" class="ficha__tabla">
            <thead>
              <tr>
                <th></th>
                <th>Mínimos</th>
                <th>Recomendados</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="fila in filasRequisitos" :key="fila.clave">
                <th>{{ fila.etiqueta }}</th>
                <td>{{ requisitos.minimos[fila.clave] }}</td>
                <td>{{ requisitos.recomendados[fila.clave] }}</td>
              </tr>
            </tbody>
          </table>

          <aside class="ficha__lado">
            <p class="ficha__label">Plataformas</p>
            <ul class="ficha__chips">
              <li v-for="plataforma in ficha.plataformas" :key="plataforma" class="ficha__chip">
                {{ plataforma }}
              </li>
            </ul>

            <p class="ficha__label">Idiomas</p>
            <ul class="ficha__chips">
              <li v-for="idioma in ficha.idiomas" :key="idioma" class="ficha__chip">{{ idioma }}</li>
            </ul>
          </aside>
        </div>
      </div>

      <!-- Eventos de este juego (torneos, ofertas, etc.). Si no tiene ninguno, no aparece -->
      <div v-if="eventosDelJuego.length > 0" class="detail__section detail__eventos">
        <h2>Eventos de este juego</h2>

        <ul class="detail__eventos-lista">
          <li
            v-for="evento in eventosDelJuego"
            :key="evento.id"
            class="evento-fila"
            :class="{ 'evento-fila--pasado': evento.fechaFin < hoy }"
          >
            <span class="evento-fila__tipo" :style="{ background: colores[evento.tipo] }">
              {{ nombres[evento.tipo] }}
            </span>

            <div class="evento-fila__info">
              <p class="evento-fila__nombre">{{ evento.nombre }}</p>
              <p class="evento-fila__fecha">
                {{ cuando(evento) }} · {{ evento.hora }} · {{ evento.lugar }}
              </p>
            </div>

            <!-- Solo en torneos, transmisiones y lanzamientos tiene sentido asistir -->
            <button
              v-if="tiposConAsistencia.includes(evento.tipo)"
              class="evento-fila__asistir"
              :class="{ 'evento-fila__asistir--activo': asistire(evento.id) }"
              @click="asistir(evento.id)"
            >
              {{ asistire(evento.id) ? '✓ Asistencia registrada' : 'Registrar asistencia' }}
            </button>
          </li>
        </ul>

        <RouterLink to="/calendario" class="detail__eventos-link">Ver en el calendario &rarr;</RouterLink>
      </div>

      <!-- RESEÑAS -->
      <ResenasJuego :juego-id="game.id" />
     

      <!-- Juegos que comparten etiquetas con este -->
      <RecommendedGames
        v-if="similares.length > 0"
        :games="similares"
        title="Juegos similares"
        class="detail__similares"
      />
    </section>
  </div>

  <p v-else>No se encontró ese juego.</p>
</template>

<style scoped>
.detail-page {
  position: relative;
  overflow: clip;
}
 
/* Imagen del juego borrosa que se va desvaneciendo hacia abajo */
.detail-page__backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 600px;
  background-size: cover;
  background-position: center;
  /* brightness y saturate bajos: el fondo queda apagado y no pelea con el texto */
  filter: blur(10px) brightness(0.4) saturate(0.7);
  transform: scale(1.1);
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
  mask-image: linear-gradient(to bottom, #000 0%, transparent 100%);
}
 
.detail {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 60px;
  color: #c7d5e0;
  font-family: Arial, sans-serif;
}
 
.detail__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  background: rgba(42, 71, 94, 0.4);
  border: 1px solid rgba(102, 192, 244, 0.2);
  border-radius: 3px;
  color: #66c0f4;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
  margin-bottom: 16px;
  padding: 6px 12px;
  transition: all 0.2s ease;
  text-shadow: none;
}

.detail__back:hover {
  background: rgba(42, 71, 94, 0.8);
  border-color: #66c0f4;
  color: #ffffff;
  transform: translateX(-2px); /* Pequeño efecto dinámico hacia la izquierda al pasar el cursor */
}
 
.detail__breadcrumb {
  font-size: 0.8rem;
  color: #c7d5e0;
  margin: 0 0 8px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
}
 
.detail__crumb {
  color: inherit;
  text-decoration: none;
}
 
.detail__crumb:hover {
  color: #66c0f4;
}
 
.detail__title {
  font-size: 2rem;
  color: #fff;
  margin: 0 0 20px;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.8);
}
 
/* Video, miniaturas y tarjeta dentro de un solo contenedor, como en Steam */
.detail__main {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  background: rgba(22, 33, 48, 0.88);
  padding: 16px;
  border-radius: 6px;
}
 
.detail__player {
  background: #000;
  border-radius: 4px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
}
 
.detail__player-media {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
 
.detail__thumbs {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  overflow-x: auto;
}
 
.detail__thumb {
  position: relative;
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
  border-radius: 3px;
  overflow: hidden;
  flex: 0 0 110px;
  height: 62px;
  background: #000;
}
 
.detail__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0.75;
}
 
.detail__thumb--active {
  border-color: #66c0f4;
}
 
.detail__thumb--active img {
  opacity: 1;
}
 
.detail__thumb-play {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1;
}
 
.detail__sidebar {
  position: sticky;
  top: 150px; /* debajo del TopBar y el menú, que ahora quedan fijos */
}
 
.detail__cover {
  width: 100%;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  border-radius: 3px;
  margin-bottom: 12px;
}
 
.detail__tagline {
  font-style: italic;
  color: #67c1f5;
  margin: 0 0 8px;
}
 
.detail__description {
  font-size: 0.85rem;
  line-height: 1.5;
  margin: 0 0 14px;
}
 
.detail__facts {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 8px;
  font-size: 0.8rem;
  margin: 0 0 14px;
}
 
.detail__facts dt {
  color: #8f98a0;
}
 
.detail__facts dd {
  margin: 0;
  color: #fff;
  text-align: right;
}
 
.detail__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}
 
.detail__tag {
  background: rgba(103, 193, 245, 0.15);
  color: #67c1f5;
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 2px;
}
 
.detail__price {
  font-size: 1.1rem;
  font-weight: bold;
  color: #a4d007;
}
 
.detail__buy {
  width: 100%;
  margin-top: 12px;
  padding: 10px;
  border: none;
  border-radius: 3px;
  background: #5c7e10;
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}
 
.detail__buy:hover {
  background: #76a314;
}

/* Biblioteca */
.detail__owned {
  margin: 12px 0 0;
  padding: 10px;
  border-radius: 3px;
  background: rgba(164, 208, 7, 0.12);
  color: #a4d007;
  font-size: 0.95rem;
  font-weight: 700;
  text-align: center;
}

/* Lista de deseados */
.detail__wish {
  width: 100%;
  margin-top: 8px;
  padding: 9px;
  border: 1px solid #2a475e;
  border-radius: 3px;
  background: none;
  color: #66c0f4;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}

.detail__wish:hover {
  background: #2a475e;
  color: #ffffff;
}

.detail__wish--on {
  border-color: #66c0f4;
  color: #ffffff;
}
 
 
.detail__section {
  margin-top: 32px;
  text-align: left;
}
 
/* Mismas columnas 2 / 1 de arriba (video y tarjeta); el padding la alinea con ese contenedor */
.detail__lower {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  margin-top: 32px;
  padding: 0 16px;
}
 
.detail__lower .detail__section {
  margin-top: 0;
}
 
/* Ficha técnica: mismas columnas 2 / 1 que el bloque de arriba */
.detail__ficha {
  padding: 0 16px;
}

.ficha {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.ficha__tabla {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
  text-align: left;
}

.ficha__tabla th,
.ficha__tabla td {
  padding: 8px 10px;
  border-bottom: 1px solid #2a475e;
  vertical-align: top;
}

.ficha__tabla thead th {
  color: #66c0f4;
  font-size: 0.8rem;
}

.ficha__tabla tbody th {
  width: 24%;
  color: #8f98a0;
  font-weight: normal;
}

/* Contenedor oscuro, igual que el de creadores de contenido */
.ficha__lado {
  background: #101a26;
  border-radius: 4px;
  padding: 14px;
}

/* Si no hay tabla de requisitos (juegos de consola), esta caja ocupa todo el ancho */
.ficha__lado:only-child {
  grid-column: 1 / -1;
}

.ficha__label {
  margin: 0 0 8px;
  color: #8f98a0;
  font-size: 0.85rem;
}

.ficha__chips + .ficha__label {
  margin-top: 14px;
}

.ficha__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ficha__chip {
  background: rgba(103, 193, 245, 0.15);
  color: #67c1f5;
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 2px;
}

/* Eventos de este juego: misma alineación que el bloque de arriba */
.detail__eventos {
  padding: 0 16px;
}

.detail__eventos-lista {
  display: grid;
  gap: 10px;
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
}

.evento-fila {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: rgba(22, 32, 45, 0.8);
  border: 1px solid #2a475e;
  border-radius: 8px;
}

/* Los eventos que ya pasaron se ven más tenues, igual que en el calendario */
.evento-fila--pasado {
  opacity: 0.55;
}

.evento-fila__tipo {
  flex: none;
  padding: 4px 12px;
  border-radius: 999px;
  color: #0b1018;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.evento-fila__info {
  flex: 1;
  min-width: 0;
}

.evento-fila__nombre {
  margin: 0;
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
}

.evento-fila__fecha {
  margin: 3px 0 0;
  color: #8f98a0;
  font-size: 0.8rem;
}

.evento-fila__asistir {
  flex: none;
  white-space: nowrap; /* el texto del botón no se parte en dos líneas */
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  background: linear-gradient(135deg, #5ba32b, #7bc43f);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.evento-fila__asistir:hover {
  filter: brightness(1.12);
}

.evento-fila__asistir--activo {
  background: #5ba32b;
}

.detail__eventos-link {
  color: #66c0f4;
  font-size: 0.9rem;
  text-decoration: none;
}

.detail__eventos-link:hover {
  color: #ffffff;
}

/* Si no hay creadores, el texto ocupa todo el ancho */
.detail__lower .detail__section:only-child {
  grid-column: 1 / -1;
}
 
/* Contenedor oscuro, como el de Steam */
.detail__creators {
  background: #101a26;
  border-radius: 4px;
  padding: 14px;
}
 
.detail__creators-label {
  margin: 0 0 10px;
  color: #8f98a0;
  font-size: 0.85rem;
}
 
.detail__creators .detail__influencers {
  margin: 0;
}
 
.detail__section h2 {
  font-size: 1.2rem;
  color: #fff;
  border-bottom: 1px solid #3c4a58;
  padding-bottom: 8px;
  margin-bottom: 14px;
}
 
.detail__features {
  list-style: disc;
  padding-left: 20px;
  display: grid;
  gap: 8px;
  font-size: 0.9rem;
  text-align: left;
}
 
.detail__influencers {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
 
/* boton de creador de contenido nombrey plataforma con el color cada red*/
.influencer-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 20px;
  text-decoration: none;
  color: #fff;
  font-size: 0.85rem;
  background: #2a2f3a;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
 
.influencer-chip:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
}
 
.influencer-chip__platform {
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.7rem;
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
 
@media (max-width: 800px) {
  .detail__main {
    grid-template-columns: 1fr;
  }
 
  .detail__lower {
    grid-template-columns: 1fr;
    padding: 0;
  }

  .detail__eventos,
  .detail__ficha {
    padding: 0;
  }

  .ficha {
    grid-template-columns: 1fr;
  }

  .evento-fila {
    flex-wrap: wrap;
  }
}
 
/* RecommendedGames ya trae su propio padding, aquí lo ajustamos al ancho de la página */
.detail .detail__similares {
  padding: 0;
  margin-top: 32px;
}
 
/* Celulares: menos espacio a los lados y la tarjeta ya no se queda fija */
@media (max-width: 700px) {
  .detail {
    padding: 16px 12px;
  }
 
  .detail__title {
    font-size: 1.5rem;
  }
 
  .detail__main {
    padding: 12px;
  }
 
  .detail__sidebar {
    position: static;
  }
}
</style>