<script setup lang="ts">
// Panel de una categoría en el inicio: 4 juegos en cuadrícula de 2x2
import GameTile from './GameTitle.vue'

defineProps<{
  title: string
  games: any[]
}>()
</script>

<template>
  <div class="panel">
    <h2 class="panel__title">{{ title }}</h2>

    <div class="panel__box">
      <div class="panel__grid">
        <GameTile
          v-for="juego in games"
          :key="juego.id"
          :game-id="juego.id"
          :image="juego.cover"
          :title="juego.title"
          :price="juego.price"
          :descuento="juego.descuento"
          compacto
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: Arial, sans-serif;
}
 
/* Título con una barrita de color a la izquierda */
.panel__title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: #ffffff;
  font-size: 1.1rem;
  letter-spacing: 0.5px;
}

.panel__title::before {
  content: '';
  width: 4px;
  height: 1.1em;
  border-radius: 2px;
  background: linear-gradient(180deg, #66c0f4, #1a9fff);
}

/* Caja con degradado, borde fino y sombra; al pasar el mouse el borde se ilumina */
.panel__box {
  padding: 12px;
  background: linear-gradient(160deg, rgba(31, 48, 69, 0.95), rgba(22, 33, 47, 0.95));
  border: 1px solid #2a475e;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.panel:hover .panel__box {
  border-color: #3d6a8d;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
}

.panel__grid {
  display: grid;
  /* minmax(0, 1fr): las dos columnas siempre miden lo mismo, sin importar el contenido */
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}
 
/* Pantallas chicas: la imagen toma la proporción de la portada en vez de un alto fijo */
@media (max-width: 1000px) {
  .panel__grid :deep(.tile__image-wrap) {
    height: auto !important;
    aspect-ratio: 460 / 215;
  }
}
</style>