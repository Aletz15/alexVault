<script setup lang="ts">
// Reseñas de un juego: promedio de estrellas y la lista (salen de data/resenas.json)
import { computed } from 'vue'
import resenasJson from '../data/resenas.json'
import type { Resena } from '../interfaces/resena.interface'

// El id del juego llega desde GameDetails
const props = defineProps<{
  juegoId: string
}>()

const todas = resenasJson as Resena[]

// Solo las reseñas de este juego
const resenas = computed(() => todas.filter((r) => r.juegoId === props.juegoId))

// Promedio de estrellas: se suman y se divide entre cuántas hay
const promedio = computed(() => {
  if (resenas.value.length === 0) return 0

    //sumo estrellas y divide entre las 3 reseñas
  let suma = 0
  for (const resena of resenas.value) {
    suma = suma + resena.estrellas
  }
  return suma / resenas.value.length
})

// 4 -> '★★★★☆'
function estrellas(cantidad: number): string {
  return '★'.repeat(cantidad) + '☆'.repeat(5 - cantidad)
}

// '2026-10-12' -> '12 de octubre de 2026'
function fechaCorta(fecha: string): string {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
</script>

<template>
  <!-- Si el juego no tiene reseñas (por ejemplo, un próximo lanzamiento), no aparece nada -->
  <section v-if="resenas.length > 0" class="resenas">
    <h2 class="resenas__title">Reseñas de los jugadores</h2>

    <div class="resenas__resumen">
      <span class="resenas__nota">{{ promedio.toFixed(1) }}</span>
      <div>
        <span class="resenas__estrellas">{{ estrellas(Math.round(promedio)) }}</span>
        <p class="resenas__cuenta">{{ resenas.length }} reseñas</p>
      </div>
    </div>

    <ul class="resenas__lista">
      <li v-for="resena in resenas" :key="resena.id" class="resena">
        <div class="resena__cabecera">
          <span class="resena__usuario">{{ resena.usuario }}</span>
          <span class="resena__estrellas">{{ estrellas(resena.estrellas) }}</span>
        </div>
        <p class="resena__fecha">{{ fechaCorta(resena.fecha) }}</p>
        <p class="resena__texto">{{ resena.comentario }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.resenas {
  margin-top: 40px;
  font-family: Arial, sans-serif;
  color: #c7d5e0;
}

.resenas__title {
  margin: 0 0 16px;
  color: #ffffff;
  font-size: 1.2rem;
}

/* Promedio con estrellas */
.resenas__resumen {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
}

.resenas__nota {
  color: #ffffff;
  font-size: 2.4rem;
  font-weight: 700;
}

.resenas__estrellas {
  color: #f0ad4e;
  font-size: 1.2rem;
  letter-spacing: 2px;
}

.resenas__cuenta {
  margin: 2px 0 0;
  color: #8f98a0;
  font-size: 0.8rem;
}

/* Una tarjeta por reseña, en columnas */
.resenas__lista {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.resena {
  padding: 16px;
  background: rgba(22, 32, 45, 0.8);
  border: 1px solid #2a475e;
  border-radius: 8px;
}

.resena__cabecera {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.resena__usuario {
  color: #66c0f4;
  font-size: 0.9rem;
  font-weight: 700;
}

.resena__estrellas {
  font-size: 0.85rem;
}

.resena__fecha {
  margin: 4px 0 10px;
  color: #8f98a0;
  font-size: 0.72rem;
}

.resena__texto {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .resenas__lista {
    grid-template-columns: 1fr;
  }
}
</style>