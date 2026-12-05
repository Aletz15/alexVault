<script setup lang="ts">
// Flecha para pasar al juego anterior / siguiente en un carrusel.
// Solo se encarga de verse y avisar con "pasar"; quien la usa decide dónde ponerla y qué hacer.
defineProps<{
  direccion: 'izquierda' | 'derecha'
}>()

const emit = defineEmits<{
  (x: 'pasar'): void
}>()
</script>

<template>
  <button
    class="flecha"
    :aria-label="direccion === 'izquierda' ? 'Anterior' : 'Siguiente'"
    @click="emit('pasar')"
  >
    {{ direccion === 'izquierda' ? '❮' : '❯' }}
  </button>
</template>

<style scoped>
.flecha {
  width: 40px;
  height: 64px;
  border: none;
  border-radius: 4px;
  background: rgba(27, 40, 56, 0.9);
  color: #ffffff;
  font-size: 1.4rem;
  cursor: pointer;
}

.flecha:hover {
  background: #2a475e;
}
</style>