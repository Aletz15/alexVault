<script setup lang="ts">
// Página de Ofertas (ruta /ofertas): juegos con descuento + filtros y orden
import { ref, computed } from 'vue'
import { games } from '../data/games'
import { categories } from '../data/categories'
import { precioFinal, precioNumerico } from '../data/carrito'
import PrecioTag from '../components/PrecioTag.vue'

// Filtros (ref = lo que el usuario elige)
const categoriaElegida = ref('todas') // 'todas' o el id de una categoría
const descuentoMinimo = ref(0) // 0 = todos, 20, 50...
const orden = ref('descuento') // 'descuento' | 'precio' | 'puntuacion'

// Solo los juegos que tienen descuento
const conDescuento = games.filter((g) => g.descuento)

// computed: se recalcula solo cuando cambia algún filtro
const ofertas = computed(() => {
  // 1) filtrar por categoría y por descuento mínimo
  const lista = conDescuento.filter(
    (g) =>
      (categoriaElegida.value === 'todas' || g.category === categoriaElegida.value) &&
      (g.descuento ?? 0) >= descuentoMinimo.value,
  )

  // 2) ordenar (sort modifica el arreglo, por eso ya es una copia hecha por filter)
  if (orden.value === 'descuento') {
    lista.sort((a, b) => (b.descuento ?? 0) - (a.descuento ?? 0))
  } else if (orden.value === 'precio') {
    lista.sort(
      (a, b) =>
        precioNumerico(precioFinal(a.price, a.descuento)) -
        precioNumerico(precioFinal(b.price, b.descuento)),
    )
  } else {
    lista.sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
  }
  return lista
})

function limpiar() {
  categoriaElegida.value = 'todas'
  descuentoMinimo.value = 0
  orden.value = 'descuento'
}
</script>

<template>
  <section class="ofertas">
    <h1 class="ofertas__title">Ofertas</h1>
    <p class="ofertas__text">{{ ofertas.length }} juego(s) con descuento</p>

    <!-- Filtros -->
    <div class="ofertas__filtros">
      <div class="ofertas__grupo">
        <span class="ofertas__label">Categoría</span>
        <button
          class="ofertas__chip"
          :class="{ 'ofertas__chip--on': categoriaElegida === 'todas' }"
          @click="categoriaElegida = 'todas'"
        >
          Todas
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          class="ofertas__chip"
          :class="{ 'ofertas__chip--on': categoriaElegida === cat.id }"
          @click="categoriaElegida = cat.id"
        >
          {{ cat.title }}
        </button>
      </div>

      <div class="ofertas__grupo">
        <span class="ofertas__label">Descuento</span>
        <button
          v-for="min in [0, 20, 50]"
          :key="min"
          class="ofertas__chip"
          :class="{ 'ofertas__chip--on': descuentoMinimo === min }"
          @click="descuentoMinimo = min"
        >
          {{ min === 0 ? 'Todos' : min + '% o más' }}
        </button>
      </div>

      <div class="ofertas__grupo">
        <label class="ofertas__label" for="orden">Ordenar por</label>
        <select id="orden" v-model="orden" class="ofertas__select">
          <option value="descuento">Mayor descuento</option>
          <option value="precio">Menor precio</option>
          <option value="puntuacion">Mejor puntuados</option>
        </select>
      </div>
    </div>

    <!-- Resultados -->
    <div v-if="ofertas.length" class="ofertas__grid">
      <RouterLink
        v-for="game in ofertas"
        :key="game.id"
        :to="{ name: 'juego', params: { gameId: game.id } }"
        class="ofertas__card"
      >
        <img class="ofertas__cover" :src="game.cover" :alt="game.title" />
        <div class="ofertas__body">
          <p class="ofertas__nombre">{{ game.title }}</p>
          <p class="ofertas__score">Puntuación: {{ game.score }}/100</p>
          <PrecioTag :price="game.price" :descuento="game.descuento" />
        </div>
      </RouterLink>
    </div>

    <!-- Si ningún juego cumple los filtros -->
    <div v-else class="ofertas__vacio">
      <p>No hay ofertas con esos filtros.</p>
      <button class="ofertas__chip" @click="limpiar">Quitar filtros</button>
    </div>
  </section>
</template>

<style scoped>
.ofertas {
  max-width: 1300px;
  margin: 0 auto;
  padding: 24px 20px 60px;
  font-family: Arial, sans-serif;
}

.ofertas__title {
  margin: 0 0 6px;
  color: #ffffff;
  font-size: 2rem;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.ofertas__text {
  margin: 0 0 18px;
  color: #8f98a0;
  font-size: 0.95rem;
}

.ofertas__filtros {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
  padding: 14px 16px;
  background: rgba(27, 40, 56, 0.55);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}

.ofertas__grupo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.ofertas__label {
  min-width: 90px;
  color: #8f98a0;
  font-size: 0.85rem;
}

.ofertas__chip {
  background: none;
  border: 1px solid #2f4257;
  border-radius: 14px;
  color: #66c0f4;
  font-size: 0.85rem;
  padding: 6px 14px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.ofertas__chip:hover {
  background: #2a475e;
  color: #ffffff;
}

.ofertas__chip:focus-visible,
.ofertas__select:focus-visible {
  outline: 2px solid #66c0f4;
  outline-offset: 2px;
}

.ofertas__chip--on {
  background: #66c0f4;
  border-color: #66c0f4;
  color: #0f141c;
  font-weight: 700;
}

.ofertas__select {
  background: #1b2838;
  border: 1px solid #2f4257;
  border-radius: 4px;
  color: #ffffff;
  font-size: 0.9rem;
  padding: 6px 10px;
  cursor: pointer;
}

.ofertas__select:hover {
  border-color: #66c0f4;
}

.ofertas__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.ofertas__card {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  background: #1b2838;
  border: 1px solid #2a475e;
  border-radius: 6px;
  overflow: hidden;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.ofertas__card:hover {
  transform: translateY(-4px);
  border-color: #66c0f4;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);
}

.ofertas__cover {
  width: 100%;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  display: block;
}

.ofertas__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px 14px;
  color: #ffffff;
}

.ofertas__nombre {
  font-weight: 700;
  font-size: 1rem;
  line-height: 1.25;
}

.ofertas__score {
  color: #8f98a0;
  font-size: 0.8rem;
}

.ofertas__vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px 0;
  color: #c7d5e0;
}

@media (max-width: 1000px) {
  .ofertas__grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .ofertas {
    padding: 16px 12px 40px;
  }

  .ofertas__grid {
    grid-template-columns: 1fr;
  }

  .ofertas__label {
    min-width: 100%;
  }
}
</style>