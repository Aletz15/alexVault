<script setup lang="ts">
// Página de inicio (ruta /): destacados, novedades, un panel por categoría,
// explorar por categoría y mejor puntuados
import Reveal from '../components/RevealContent.vue' // NUEVO: animación al hacer scroll
import { useSesion } from '../composables/usesesion'
import HomeFeatured from '../components/inicio/HomeFeatured.vue'
import HomeNovedades from '../components/inicio/HomeNovedades.vue'
import HomeBanner from '../components/inicio/HomeBanner.vue'
import EventosProximos from '../components/inicio/EventosProximos.vue'
import CategoryPanel from '../components/inicio/CategoryPanel.vue'
import RecommendedGames from '../components/RecommendedGames.vue'
import { categories } from '../data/categories'
import { useEventos } from '../composables/useeventos'
import { proximosLanzamientos, juegosMejorPuntuados } from '../data/novedades'
import { juegosDestacados, novedadesDestacadas, paneles } from '../data/inicio'
import RevealContent from '../components/RevealContent.vue'

// Los eventos son los mismos del calendario (los que crea el admin también salen aquí)
const { eventos } = useEventos()

// NUEVO: el banner solo existe sin sesión; el Reveal que lo envuelve también tiene que desaparecer
const { usuarioActual } = useSesion()
</script>

<template>
  <div class="home">
    <RevealContent>
      <HomeFeatured :games="juegosDestacados" />
    </RevealContent>

    <RevealContent>
      <HomeNovedades :proximos="proximosLanzamientos" :destacados="novedadesDestacadas" />
    </RevealContent>

    <!-- Próximos eventos (los mismos del calendario) -->
    <RevealContent>
      <EventosProximos :eventos="eventos" />
    </RevealContent>

    <!-- Invitación a iniciar sesión (solo si no hay sesión) -->
    <RevealContent v-if="!usuarioActual">
      <HomeBanner :imagen="juegosDestacados[3].cover" />
    </RevealContent>

    <!-- Un panel por categoría (cada uno aparece un poco después que el anterior) -->
    <section class="home__paneles">
      <RevealContent v-for="(panel, i) in paneles" :key="panel.id" :retraso="i * 150">
        <CategoryPanel :title="panel.title" :games="panel.games" />
      </RevealContent>
    </section>

    <!-- Tiles de categorías: cada uno lleva a /categorias/:categoriaId -->
    <RevealContent>
      <section class="home__section">
        <h2 class="home__title">Explorar por categoría</h2>
        <div class="home__tiles">
          <RouterLink
            v-for="cat in categories"
            :key="cat.id"
            :to="{ name: 'categoria', params: { categoriaId: cat.id } }"
            class="home__tile"
          >
            <div
              class="home__tile-bg"
              :style="{ backgroundImage: `url(${cat.backgroundImage})` }"
            ></div>
            <span class="home__tile-label">{{ cat.title }}</span>
          </RouterLink>
        </div>
      </section>
    </RevealContent>

    <RevealContent>
      <RecommendedGames :games="juegosMejorPuntuados" title="Mejor puntuados" />
    </RevealContent>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 48px;
  padding-top: 32px;
}
 
.home__paneles,
.home__section {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 20px;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}
 
.home__paneles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  align-items: start;
}
 
/* Título con una barrita de color a la izquierda */
.home__title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ffffff;
  font-size: 1.4rem;
  margin: 0 0 14px;
}

.home__title::before {
  content: '';
  width: 4px;
  height: 1.1em;
  border-radius: 2px;
  background: linear-gradient(180deg, #66c0f4, #1a9fff);
}
 
.home__tiles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
 
.home__tile {
  position: relative;
  height: 150px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.4);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

/* Al pasar el mouse la categoría sube y la sombra crece */
.home__tile:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.55);
}

.home__tile-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transition: transform 0.35s ease;
}

.home__tile:hover .home__tile-bg {
  transform: scale(1.07);
}

/* Capa oscura abajo para que el letrero siempre se lea */
.home__tile::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(11, 16, 24, 0.05) 30%, rgba(11, 16, 24, 0.65));
}

.home__tile-label {
  position: relative;
  z-index: 1;
  background: rgba(255, 255, 255, 0.92);
  color: #0b0f15;
  font-weight: 700;
  font-size: 0.95rem;
  letter-spacing: 1.5px;
  padding: 9px 20px;
  border-radius: 6px;
  transition: background 0.2s ease;
}

.home__tile:hover .home__tile-label {
  background: #66c0f4;
}

/* Tablets y celulares: los paneles de categoría uno debajo del otro */
@media (max-width: 1000px) {
  .home__paneles {
    grid-template-columns: 1fr;
  }
}
 
@media (max-width: 700px) {
  .home {
    gap: 32px;
    padding-top: 20px;
  }
 
  .home__paneles,
  .home__section {
    padding: 0 12px;
  }
 
  .home__title {
    font-size: 1.2rem;
  }
 
  .home__tiles {
    grid-template-columns: 1fr;
  }
 
  .home__tile {
    height: 110px;
  }
}
</style>