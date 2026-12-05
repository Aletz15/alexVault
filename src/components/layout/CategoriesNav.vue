<script setup lang="ts">
// Barra con "Navegar", "Recomendaciones" y "Categorías": cada botón abre su propio panel desplegable
import { ref } from 'vue'
import { categories } from '../../data/categories'
import { juegosMejorPuntuados } from '../../data/novedades'
import { useSesion } from '../../composables/usesesion'

// activeCategoryId es opcional: en el inicio no hay categoría activa
defineProps<{
  activeCategoryId?: string
}>()

// Cuál panel está abierto: 'navegar', 'categorias' o ninguno (null)
const panelAbierto = ref<'navegar' | 'recomendaciones' | 'categorias' | 'ofertas' |null>(null)

// Panel de Recomendaciones: los 3 mejor puntuados
const recomendados = juegosMejorPuntuados.slice(0, 3)

function alternarPanel(panel: 'navegar' | 'recomendaciones' | 'categorias' | 'ofertas') {
  panelAbierto.value = panelAbierto.value === panel ? null : panel
}

// Cierra el panel (el RouterLink de cada opción ya se encarga de cambiar de página)
function cerrarPaneles() {
  panelAbierto.value = null
}

const { usuarioActual, avisarCalendario } = useSesion()

function pedirLogin(){
  cerrarPaneles()
  avisarCalendario()
}

</script>

<template>
  <div>
    <!-- Fondo oscuro del panel, clickearlo también lo cierra -->
    <div v-if="panelAbierto" class="categories-backdrop" @click="cerrarPaneles"></div>

    <div class="categories-nav">
      <div class="categories-bar">
        <!-- NAVEGAR: menú chico que cae debajo del botón -->
        <div class="menu-item">
          <button class="categories-toggle" @click="alternarPanel('navegar')">
            Navegar
            <span class="caret" :class="{ 'caret--open': panelAbierto === 'navegar' }">&#9662;</span>
          </button>

          <Transition name="dropdown">
            <nav v-if="panelAbierto === 'navegar'" class="navegar-panel">
              <RouterLink to="/" class="navegar-item" @click="cerrarPaneles">
                <span class="navegar-item__title">Página principal</span>
              </RouterLink>
              <RouterLink to="/novedades" class="navegar-item" @click="cerrarPaneles">
                <span class="navegar-item__title">Novedades</span>
                <span class="navegar-item__subtitle">Explora lo nuevo en AlexVault</span>
              </RouterLink>
              <RouterLink to="/proximos" class="navegar-item" @click="cerrarPaneles">
                <span class="navegar-item__title">Próximos lanzamientos</span>
                <span class="navegar-item__subtitle">Consulta los juegos que están por salir</span>
              </RouterLink>
            </nav>
          </Transition>
        </div>

        <button class="categories-toggle" @click="alternarPanel('recomendaciones')">
          Recomendaciones
          <span class="caret" :class="{ 'caret--open': panelAbierto === 'recomendaciones' }">&#9662;</span>
        </button>

        <button class="categories-toggle" @click="alternarPanel('categorias')">
          Categorías
          <span class="caret" :class="{ 'caret--open': panelAbierto === 'categorias' }">&#9662;</span>
        </button>

        <!-- Ofertas no despliega panel: lleva directo a la ruta /ofertas -->
        <RouterLink to="/ofertas" class="categories-toggle categories-link" @click="cerrarPaneles">
          Ofertas
        </RouterLink>
      </div>

      <!-- OFERTAS-->
       

      <!-- RECOMENDACIONES: lista de juegos + tarjeta de próximos lanzamientos -->
      <Transition name="dropdown">
        <nav v-if="panelAbierto === 'recomendaciones'" class="category-panel">
          <div class="category-panel__inner">
            <div class="reco">
              <div>
                <p class="reco__label">Mejor puntuados</p>
                <div class="reco__list">
                  <RouterLink
                    v-for="juego in recomendados"
                    :key="juego.id"
                    :to="{ name: 'juego', params: { gameId: juego.id } }"
                    class="reco__item"
                    @click="cerrarPaneles"
                  >
                    <img class="reco__thumb" :src="juego.cover" :alt="juego.title" />
                    <div>
                      <span class="reco__title">{{ juego.title }}</span>
                      <span class="reco__price">{{ juego.price }}</span>
                    </div>
                  </RouterLink>
                </div>
              </div>

              <div class="reco__promo">
                <!--CALENDARIO lleva a la ruta /calendario -->
                <span class="reco__promo-icon">📅</span>

                <div class="reco__promo-body">
                  <h3 class="reco__promo-title">Tu calendario personal</h3>
                  <p class="reco__promo-text">
                    Explora una lista hecha para ti con los juegos que salieron hace poco o que
                    están por salir.
                  </p>
                <!-- con sesion lleva al calendario. sin sesion invitado abre para login/register-->
                  <RouterLink v-if="usuarioActual"
                  :to="{ name: 'calendario' }"
                  class="reco__button" 
                  @click="cerrarPaneles">Explorar mi calendario &rarr;</RouterLink>
                  <button v-else class="reco__button" @click="pedirLogin">Explorar mi calendario &rarr;</button>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </Transition>

      <!-- Panel de ancho completo que se despliega hacia abajo, como en Steam -->
      <Transition name="dropdown">
        <nav v-if="panelAbierto === 'categorias'" class="category-panel">
          <div class="category-panel__inner">
            <RouterLink
              v-for="cat in categories"
              :key="cat.id"
              :to="{ name: 'categoria', params: { categoriaId: cat.id } }"
              class="category-tile"
              :class="{ 'category-tile--active': cat.id === activeCategoryId }"
              @click="cerrarPaneles"
            >
              <div
                class="category-tile__bg"
                :style="{ backgroundImage: `url(${cat.backgroundImage})` }"
              ></div>
              <span class="category-tile__label">{{ cat.title }}</span>
            </RouterLink>
          </div>
        </nav>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.categories-nav {
  position: relative;
  z-index: 30;
  background: #1b2838;
}
 
.categories-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 20;
}
 
.categories-bar {
  max-width: 1300px;
  height: 46px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
}
 
.categories-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #66c0f4;
  font-family: Arial, sans-serif;
  font-size: 0.95rem;
  font-weight: bold;
  letter-spacing: 0.3px;
  cursor: pointer;
  padding: 8px 0;
}
 
.categories-link {
  text-decoration: none;
}

.categories-toggle:hover {
  color: #ffffff;
}
 
.caret {
  display: inline-block;
  font-size: 0.7rem;
  transition: transform 0.2s ease;
}
 
.caret--open {
  transform: rotate(180deg);
}
 
/* ancho de la pantalla */
.category-panel {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #1b2838;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.5);
}
 
.category-panel__inner {
  max-width: 1300px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
 
/* Animación de "desplegado hacia abajo" al abrir/cerrar */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
 
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
 
.category-tile {
  position: relative;
  display: block;
  text-decoration: none;
  flex: none;
  width: 190px;
  height: 100px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 6px;
  overflow: hidden;
  background-color: #2a2f3a;
  cursor: pointer;
  transition: border-color 0.2s ease;
}
 
.category-tile--active {
  border-color: #66c0f4;
}
 
/* hover solo hace zoom a la imagen */
.category-tile__bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transition: transform 0.35s ease;
}
 
.category-tile:hover .category-tile__bg {
  transform: scale(1.12);
}
 
.category-tile__label {
  position: absolute;
  left: 50%;
  top: 62%;
  transform: translate(-50%, -50%);
  z-index: 1;
  background: #ffffff;
  color: #111111;
  font-family: Arial, sans-serif;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.3px;
  padding: 5px 12px;
  border-radius: 2px;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}
 
/* Separación entre los botones de la barra */
.categories-bar {
  gap: 28px;
}
 
/* Contenedor de "Navegar": el menú se posiciona respecto a él */
.menu-item {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
}
 
.navegar-panel {
  position: absolute;
  top: 100%;
  left: 0;
  width: 300px;
  padding: 6px 0;
  background: #1b2838;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.5);
}
 
.navegar-item {
  display: block;
  padding: 12px 18px;
  text-decoration: none;
  font-family: Arial, sans-serif;
}
 
.navegar-item:hover {
  background: #2a475e;
}
 
.navegar-item__title {
  display: block;
  color: #ffffff;
  font-size: 0.95rem;
}
 
.navegar-item__subtitle {
  display: block;
  margin-top: 3px;
  color: #8f98a0;
  font-size: 0.75rem;
}
 
/* Panel de Recomendaciones */
.reco {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
 
.reco__label {
  margin: 0 0 10px;
  color: #8f98a0;
  font-family: Arial, sans-serif;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
 
.reco__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
 
.reco__item {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #22364a;
  border-radius: 3px;
  overflow: hidden;
  text-decoration: none;
  font-family: Arial, sans-serif;
}
 
.reco__item:hover {
  background: #2a475e;
}
 
.reco__thumb {
  width: 150px;
  height: 70px;
  object-fit: cover;
  flex: none;
  display: block;
}
 
.reco__title {
  display: block;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.95rem;
}
 
.reco__price {
  display: block;
  margin-top: 4px;
  color: #c7d5e0;
  font-size: 0.85rem;
}
 
.reco__promo {
  /* degradado calendario */
  background-image: linear-gradient(
      to right,
      rgba(15, 20, 28, 0.95) 50%,
      rgba(15, 20, 28, 0.7) 75%,
      rgba(15, 20, 28, 0.25) 100%
    ),
    url('/icons/calendar.jpg');
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 24px;
  border-radius: 4px;
  background-size: cover;
  background-position: center;
  font-family: Arial, sans-serif;
}
 
.reco__promo-icon {
  flex: none;
  font-size: 2.6rem;
}
 
.reco__promo-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
 
.reco__promo-title {
  margin: 0;
  color: #ffffff;
  font-size: 1.1rem;
}
 
.reco__promo-text {
  margin: 0;
  max-width: 360px;
  color: #c7d5e0;
  font-size: 0.85rem;
  line-height: 1.4;
}
 
.reco__button {
  align-self: flex-start;
  border: none;
  cursor: pointer;
  background: #1a9fff;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none;
  padding: 12px 20px;
  border-radius: 3px;
  display: inline-block
}
 
.reco__button:hover {
  background: #4db5ff;
}
 
/* Celulares: botones más juntos, tiles de 2 en 2 y paneles con scroll si no caben */
@media (max-width: 700px) {
  .categories-bar {
    padding: 0 12px;
    gap: 14px;
  }
 
  .categories-toggle {
    font-size: 0.85rem;
  }
 
  .category-panel {
    max-height: calc(100vh - 110px);
    overflow-y: auto;
  }
 
  .category-panel__inner {
    padding: 12px;
  }
 
  .category-tile {
    width: calc(50% - 6px);
    height: 90px;
  }
 
  .reco {
    grid-template-columns: 1fr;
  }
 
  .reco__thumb {
    width: 110px;
    height: 56px;
  }
 
  .reco__promo {
    padding: 16px;
  }
}
</style>