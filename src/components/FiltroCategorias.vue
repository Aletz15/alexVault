<script setup lang="ts">
// Botón con el icono de las rayitas (como el filtro de Steam). Al tocarlo se despliega
// la lista de opciones (Todos / Terror / Aventura...). Lo usan Biblioteca y Lista de deseados.
// Igual que TopBar.vue: recibe datos por props y avisa al padre con emit.
import { ref, computed } from 'vue'

const props = defineProps<{
  opciones: { id: string; titulo: string }[]
  activo: string // id de la opción elegida ahora
}>()

const emit = defineEmits<{
  (x: 'cambiar', id: string): void
}>()

// true = lista desplegada
const abierto = ref(false)

// Nombre de la opción elegida, para mostrarlo junto al icono
const tituloActivo = computed(() => props.opciones.find((o) => o.id === props.activo)?.titulo ?? '')

function elegir(id: string) {
  emit('cambiar', id)
  abierto.value = false
}
</script>

<template>
  <!-- Igual que el menú de usuario del TopBar: se cierra al sacar el mouse -->
  <div class="filtro" @mouseleave="abierto = false">
    <span v-if="activo !== 'todos'" class="filtro__activo">{{ tituloActivo }}</span>

    <button
      class="filtro__boton"
      :class="{ 'filtro__boton--on': abierto || activo !== 'todos' }"
      title="Opciones de filtrado para refinar tu lista de juegos"
      aria-label="Abrir opciones de filtrado"
      @click="abierto = !abierto"
    >
      <!-- Las tres rayitas, cada una más corta -->
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="6" y1="12" x2="18" y2="12" />
        <line x1="9" y1="18" x2="15" y2="18" />
      </svg>
    </button>

    <ul v-if="abierto" class="filtro__menu">
      <li v-for="opcion in opciones" :key="opcion.id">
        <button
          class="filtro__opcion"
          :class="{ 'filtro__opcion--on': opcion.id === activo }"
          @click="elegir(opcion.id)"
        >
          {{ opcion.titulo }}
          <span v-if="opcion.id === activo">&#10003;</span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.filtro {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: Arial, sans-serif;
}

/* Chip que dice qué filtro está activo */
.filtro__activo {
  padding: 4px 10px;
  border-radius: 12px;
  background: rgba(102, 192, 244, 0.15);
  color: #66c0f4;
  font-size: 0.8rem;
  font-weight: 700;
}

.filtro__boton {
  width: 42px;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #2a475e;
  border-radius: 4px;
  background: #16202d;
  color: #c7d5e0;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.filtro__boton:hover {
  border-color: #66c0f4;
  color: #ffffff;
}

/* Abierto o con un filtro puesto: se pinta azul */
.filtro__boton--on {
  background: #66c0f4;
  border-color: #66c0f4;
  color: #0f141c;
}

/* Pegado al botón (sin hueco) para que no se cierre al bajar el mouse */
.filtro__menu {
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 20;
  min-width: 200px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #1b2838;
  border: 1px solid #2a475e;
  border-radius: 4px;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.55);
}

.filtro__opcion {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border: none;
  border-radius: 3px;
  background: none;
  color: #c7d5e0;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
}

.filtro__opcion:hover {
  background: #2a475e;
  color: #ffffff;
}

.filtro__opcion--on {
  color: #66c0f4;
  font-weight: 700;
}
</style>