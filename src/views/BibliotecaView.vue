<script setup lang="ts">
// Biblioteca (ruta /biblioteca): los juegos que ya compraste. Solo se ve con sesión iniciada.
import { ref, computed } from 'vue'
import { getGameById } from '../data/games'
import { categories } from '../data/categories'
import { useSesion } from '../composables/usesesion'
import { useBiblioteca } from '../composables/usebiblioteca'
import FiltroCategorias from '../components/FiltroCategorias.vue'

const { usuarioActual, abrirAuth } = useSesion()
const { biblioteca } = useBiblioteca()

// Filtro elegido con el icono de las rayitas ('todos' = sin filtro)
const filtro = ref('todos')

// Opciones del menú: Todos + las categorías de categories.ts + Preventa
const opciones = [
  { id: 'todos', titulo: 'Todos' },
  ...categories.map((cat) => ({ id: cat.id, titulo: cat.title })),
  { id: 'preventa', titulo: 'Preventa' },
]

// Solo los juegos que cumplen el filtro (se recalcula solo cuando cambia algo)
const juegosFiltrados = computed(() =>
  biblioteca.value.filter((juego) => {
    if (filtro.value === 'todos') return true
    if (filtro.value === 'preventa') return juego.preventa
    // la categoría no viene en JuegoCarrito, se busca en games.ts
    return getGameById(juego.gameId)?.category === filtro.value
  }),
)
</script>

<template>
  <!--Biblioteca -->
  <section class="coleccion">
    <p class="coleccion__breadcrumb">
      <RouterLink to="/" class="coleccion__crumb">Inicio</RouterLink> &gt; Mi biblioteca
    </p>

    <!-- Sin sesión no hay biblioteca -->
    <template v-if="!usuarioActual">
      <h1 class="coleccion__title">Mi biblioteca</h1>
      <div class="coleccion__aviso">
        <p>Inicia sesión para ver los juegos que compraste.</p>
        <button class="coleccion__boton" @click="abrirAuth">Iniciar sesión</button>
      </div>
    </template>

    <template v-else>
      <div class="coleccion__header">
        <div>
          <h1 class="coleccion__title">Mi biblioteca</h1>
          <p class="coleccion__text">
            <template v-if="filtro === 'todos'">
              {{ biblioteca.length }} {{ biblioteca.length === 1 ? 'juego' : 'juegos' }}
            </template>
            <template v-else>{{ juegosFiltrados.length }} de {{ biblioteca.length }} juegos</template>
          </p>
        </div>

        <!-- Solo tiene sentido filtrar si ya hay juegos -->
        <FiltroCategorias
          v-if="biblioteca.length"
          :opciones="opciones"
          :activo="filtro"
          @cambiar="filtro = $event"
        />
      </div>

      <div v-if="juegosFiltrados.length" class="biblioteca__grid">
        <RouterLink
          v-for="juego in juegosFiltrados"
          :key="juego.gameId"
          :to="{ name: 'juego', params: { gameId: juego.gameId } }"
          class="biblioteca__card"
        >
          <div class="biblioteca__portada">
            <img class="biblioteca__cover" :src="juego.cover" :alt="juego.title" />
            <span v-if="juego.preventa" class="coleccion__tag">PREVENTA</span>
            <span v-else class="coleccion__tag coleccion__tag--ok">COMPRADO</span>
          </div>
          <div class="biblioteca__body">
            <p class="biblioteca__nombre">{{ juego.title }}</p>
            <p class="biblioteca__precio">Pagaste {{ juego.price }}</p>
          </div>
        </RouterLink>
      </div>

      <!-- Hay juegos, pero ninguno cumple el filtro -->
      <div v-else-if="biblioteca.length" class="coleccion__aviso">
        <p>Ningún juego de tu biblioteca cumple este filtro.</p>
        <button class="coleccion__boton" @click="filtro = 'todos'">Quitar filtro</button>
      </div>

      <!-- Biblioteca vacía -->
      <div v-else class="coleccion__aviso">
        <p>Aún no has comprado juegos.</p>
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

.coleccion__breadcrumb {
  margin: 0 0 8px;
  color: #8f98a0;
  font-size: 0.8rem;
}

.coleccion__crumb {
  color: #ffffff;
  text-decoration: none;
}

.coleccion__crumb:hover {
  text-decoration: underline;
}

/* Título a la izquierda, icono de filtro a la derecha */
.coleccion__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #2a475e;
}

.coleccion__title {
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

/* Etiqueta encima de la portada (arriba a la izquierda) */
.coleccion__tag {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 3px 9px;
  border-radius: 3px;
  background: #66c0f4;
  color: #0f141c;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.coleccion__tag--ok {
  background: #5ba32b;
}

.biblioteca__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 18px;
}

.biblioteca__card {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  background: #16202d;
  border: 1px solid #2a475e;
  border-radius: 6px;
  overflow: hidden;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.biblioteca__card:hover {
  transform: translateY(-4px);
  border-color: #66c0f4;
  box-shadow: 0 12px 26px rgba(0, 0, 0, 0.55);
}

.biblioteca__portada {
  position: relative;
  overflow: hidden;
}

.biblioteca__cover {
  width: 100%;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.biblioteca__card:hover .biblioteca__cover {
  transform: scale(1.05);
}

.biblioteca__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px 14px;
}

.biblioteca__nombre {
  margin: 0;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.25;
}

.biblioteca__precio {
  margin: 0;
  color: #8f98a0;
  font-size: 0.8rem;
}

@media (max-width: 600px) {
  .coleccion__header {
    align-items: center;
  }

  .coleccion__title {
    font-size: 1.5rem;
  }
}
</style>