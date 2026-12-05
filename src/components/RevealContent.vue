<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

defineProps<{
  retraso?: number
}>()

// La caja del template y si ya se mostró
const caja = ref<HTMLElement | null>(null)
const visible = ref(false)

// IntersectionObserver avisa cuando la caja entra a la pantalla
let observador: IntersectionObserver | null = null

onMounted(() => {
  if (!caja.value) return

  observador = new IntersectionObserver(
    (entradas) => {
      if (entradas[0].isIntersecting) {
        visible.value = true
        observador?.disconnect() // solo anima la primera vez
      }
    },
    { threshold: 0.08 },
  )
  observador.observe(caja.value)
})

onBeforeUnmount(() => observador?.disconnect())
</script>

<template>
  <div
    ref="caja"
    class="reveal"
    :class="{ 'reveal--visible': visible }"
    :style="{ transitionDelay: (retraso ?? 0) + 'ms' }"
  >
    <slot />
  </div>
</template>

<style scoped>
/* Empieza invisible y un poco más abajo; al volverse visible sube a su lugar */
.reveal {
  opacity: 0;
  transform: translateY(48px);
  transition:
    opacity 0.9s cubic-bezier(0.22, 0.61, 0.36, 1),
    transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1);
}

.reveal--visible {
  opacity: 1;
  transform: none;
}

/* Si la persona pidió menos movimiento en su sistema, no hay animación */
@media (prefers-reduced-motion: reduce) {
  .reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>