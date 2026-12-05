<script setup lang="ts">
import PrecioDescuento from '../PrecioTag.vue'

// Cuadrito de un juego: imagen (con etiqueta opcional) y el precio abajo a la derecha.
// Al hacer clic abre el detalle del juego (ruta /juego/:gameId)
defineProps<{
  gameId: string
  image: string
  title: string
  price: string
  descuento?: number
  compacto?: boolean
  badge?: string
  badgeColor?: string
  alto?: string
}>()
</script>

<template>
  <RouterLink :to="{ name: 'juego', params: { gameId } }" class="tile">
    <div class="tile__image-wrap" :style="{ height: alto ?? '84px' }">
      <img class="tile__image" :src="image" :alt="title" />
      <span v-if="badge" class="tile__badge" :style="{ background: badgeColor ?? '#a21f6b' }">
        {{ badge }}
      </span>
    </div>
    <span class="tile__price" :class="{ 'tile__price--descuento': descuento }">
      <PrecioDescuento :price="price" :descuento="descuento" :compacto="compacto" />
    </span>
  </RouterLink>
</template>

<style scoped>
.tile {
  display: flex;
  flex-direction: column;
  text-decoration: none;
  color: inherit;
  font-family: Arial, sans-serif;
  transition: transform 0.2s ease;
}

/* CSS: al pasar el mouse el cuadrito sube un poquito */
.tile:hover {
  transform: translateY(-3px);
}

.tile__image-wrap {
  position: relative;
  overflow: hidden;
  border-radius: 6px;
  background: #0f141c;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  transition: box-shadow 0.2s ease;
}

.tile:hover .tile__image-wrap {
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.55);
}

.tile__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.25s ease;
}

.tile:hover .tile__image {
  transform: scale(1.04);
}

.tile__badge {
  position: absolute;
  top: 8px;
  left: 8px;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 2px;
}

.tile__price {
  align-self: flex-end;
  background: #0f141c;
  color: #e6edf3;
  font-size: 0.75rem;
  padding: 5px 10px;
  border-radius: 0 0 6px 6px;
}

/* Con descuento la tira verde + oscura llena toda la caja, sin espacio alrededor */
.tile__price--descuento {
  padding: 0;
  overflow: hidden;
}
</style>