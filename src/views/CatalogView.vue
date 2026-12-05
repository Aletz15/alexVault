<script setup lang="ts">
// Vista (página) de categorías: botón Categorías + contenido de la categoría activa
import { computed } from 'vue'
import MosaicoJuegos from '../components/MosaicoJuegos.vue' // CAMBIO: antes GameCarrusel
import { games } from '../data/games.ts'
import { categories } from '../data/categories.ts'

// categoriaId y juegoId llegan desde la ruta (en el router tiene props: true)
const props = defineProps<{
  categoriaId?: string
  juegoId?: string
}>()

// categoria activa: la de la ruta si existe
const activeCategoryId = computed(() =>
  categories.some((c) => c.id === props.categoriaId)
    ? (props.categoriaId as string)
    : categories[0].id,
)

// Datos de la categoria activa (titulo, fondo, fuente y sus juegos)
const activeSection = computed(() => {
  const cat = categories.find((c) => c.id === activeCategoryId.value)!
  return {
    title: cat.title,
    backgroundImage: cat.heroBackgroundImage,
    titleFont: cat.titleFont,
    games: games.filter((g) => g.category === cat.id),
  }
})
</script>

<template>
  <div>
    <!-- Si la categoría no tiene juegos, solo mostramos el título como placeholder. -->
    <h1
      v-if="activeSection.games.length === 0"
      class="placeholder-title"
      :style="{ fontFamily: activeSection.titleFont }"
    >
      {{ activeSection.title }}
    </h1>

    <!-- Si tiene juegos, muestra el mosaico de portadas. -->
    <MosaicoJuegos
      v-else
      :key="activeSection.title"
      :title="activeSection.title"
      :games="activeSection.games"
      :background-image="activeSection.backgroundImage"
      :title-font="activeSection.titleFont"
    />
  </div>
</template>

<style scoped>
.placeholder-title {
  max-width: 1300px;
  margin: 60px auto;
  padding: 0 20px;
  text-align: center;
  font-size: 3rem;
  letter-spacing: 6px;
  color: #ffffff;
  font-family: Arial, sans-serif;
}
</style>