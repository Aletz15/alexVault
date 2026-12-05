<script setup lang="ts">
// Panel de Novedades del inicio: 2 cards grandes (próximos lanzamientos) + 2 chicas a la derecha
import type { UpcomingItem } from '../../interfaces/upcoming.interface'
import GameTile from './GameTitle.vue'

defineProps<{
  proximos: UpcomingItem[]
  destacados: any[]
}>()
</script>

<template>
  <section class="novedades">
    <h2 class="novedades__title">Novedades</h2>

    <div class="novedades__box">
      <!-- Cards grandes: próximos lanzamientos -->
      <GameTile
        v-for="item in proximos"
        :key="item.gameId"
        :game-id="item.gameId"
        :image="item.image"
        :title="item.footerTitle"
        :price="item.footerSubtitle"
        :badge="item.badge"
        alto="420px"
      />

      <!-- Cards chicas apiladas -->
      <div class="novedades__stack">
        <GameTile
          v-for="juego in destacados"
          :key="juego.id"
          :game-id="juego.id"
          :image="juego.cover"
          :title="juego.title"
          :price="juego.price"
          :descuento="juego.descuento"
          badge="DESTACADO"
          badge-color="#1f7a6b"
          alto="188px"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.novedades {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 20px;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}
 
.novedades__title {
  margin: 0 0 12px;
  color: #ffffff;
  font-size: 1.4rem;
}
 
.novedades__box {
  background: #1b2f45;
  padding: 16px;
  border-radius: 4px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
 
.novedades__stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
 
/* Celulares: una sola columna y las imágenes con la proporción de las portadas */
@media (max-width: 800px) {
  .novedades {
    padding: 0 12px;
  }
 
  .novedades__box {
    grid-template-columns: minmax(0, 1fr);
    padding: 12px;
  }
 
  /* !important porque el alto de GameTile viene escrito directo en el HTML (prop alto) */
  .novedades__box :deep(.tile__image-wrap) {
    height: auto !important;
    aspect-ratio: 460 / 215;
  }
}
</style>
 