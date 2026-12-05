<script setup lang="ts">
// Columna izquierda del calendario: filtros por tipo de evento y por "mis juegos".
// No filtra nada por sí sola: recibe el estado por props y AVISA con emit,
// igual que MessageBox.vue. Quien filtra es CalendarioView.vue.
import { tipos, colores, nombres, importancias, nombresImportancia } from '../data/calendario'

defineProps<{
  tiposActivos: string[] // tipos que están marcados
  conteos: Record<string, number> // cuántos eventos hay de cada tipo
  importanciasActivas: string[] // niveles de importancia marcados
  conteosImportancia: Record<string, number> // cuantos eventos hay de cada nivel de importancia
  desde: string 
  hasta: string 
  soloDeseados: boolean
  soloBiblioteca: boolean
  cantDeseados: number
  cantBiblioteca: number
}>()

const emit = defineEmits<{
  (x: 'alternarTipo', tipo: string): void
  (x: 'alternarImportancia', nivel: string): void
  (x: 'cambiarDesde', fecha: string): void
  (x: 'cambiarHasta', fecha: string): void
  (x: 'limpiarFechas'): void
  (x: 'alternarDeseados'): void
  (x: 'alternarBiblioteca'): void
}>()
</script>

<template>
  <div class="filtros">
    <section class="filtros__panel">
      <h2 class="filtros__title">Tipo de evento</h2>
      <label v-for="tipo in tipos" :key="tipo" class="filtros__fila">
        <input
          type="checkbox"
          class="filtros__check"
          :style="{ accentColor: colores[tipo] }"
          :checked="tiposActivos.includes(tipo)"
          @change="emit('alternarTipo', tipo)"
        />
        <span class="filtros__nombre">{{ nombres[tipo] }}</span>
        <span class="filtros__cant">{{ conteos[tipo] ?? 0 }}</span>
      </label>
    </section>

    <!-- filtro por importancia -->
     <section class="filtros__panel">
      <h2 class="filtros__title">Importancia</h2>
      <label v-for="nivel in importancias" :key="nivel" class="filtros__fila">
        <input type="checkbox" class="filtros__check" :checked="importanciasActivas.includes(nivel)" 
        @change="emit('alternarImportancia', nivel)" />
        <span class="filtros__nombre">{{ nombresImportancia[nivel] }}</span>
        <span class="filtros__cant">{{ conteosImportancia[nivel] ?? 0 }}</span>
      </label>
     </section>

     <!-- filtro por fechas -->
    <section class="filtros__panel">
      <h2 class="filtros__title">Rango de fechas</h2>
      <label class="filtros__campo">Desde
        <input type="date" class="filtros__fecha" :value="desde" :max="hasta || undefined"
         @input="emit('cambiarDesde', ($event.target as HTMLInputElement).value)"/>
      </label>
      <label class="filtros__campo">Hasta
        <input type="date" class="filtros__fecha" :value="hasta" :min="desde || undefined"
         @input="emit('cambiarHasta', ($event.target as HTMLInputElement).value)"/>
      </label>
      <button v-if="desde || hasta" class="filtros__limpiar" @click="emit('limpiarFechas')">Limpiar fechas</button>
    </section>

    <section class="filtros__panel">
      <h2 class="filtros__title">Mis juegos</h2>
      <label class="filtros__fila">
        <input type="checkbox" class="filtros__check" :checked="soloDeseados" @change="emit('alternarDeseados')" />
        <span class="filtros__nombre">&#9829; De mi lista de deseados</span>
        <span class="filtros__cant">{{ cantDeseados }}</span>
      </label>
      <label class="filtros__fila">
        <input type="checkbox" class="filtros__check" :checked="soloBiblioteca" @change="emit('alternarBiblioteca')" />
        <span class="filtros__nombre">&#9670; De mi biblioteca</span>
        <span class="filtros__cant">{{ cantBiblioteca }}</span>
      </label>
    </section>
  </div>
</template>

<style scoped>
.filtros {
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-family: Arial, sans-serif;
  text-align: left;
}

.filtros__panel {
  padding: 16px;
  background: rgba(22, 32, 45, 0.75);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
}

.filtros__title {
  margin: 0 0 10px;
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
}

.filtros__fila {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 0;
  color: #c7d5e0;
  font-size: 0.88rem;
  cursor: pointer;
}

.filtros__fila:hover {
  color: #ffffff;
}

.filtros__check {
  width: 16px;
  height: 16px;
  margin: 0;
  cursor: pointer;
  accent-color: #66c0f4;
}

.filtros__nombre {
  flex: 1;
}

.filtros__cant {
  color: #8f98a0;
  font-size: 0.8rem;
}

/* NUEVO: campos de fecha y botón para quitarlas */
.filtros__campo {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 10px;
  color: #c7d5e0;
  font-size: 0.8rem;
  font-weight: 700;
}

.filtros__fecha {
  background: #0f141c;
  border: 1px solid #2f4257;
  border-radius: 4px;
  color: #ffffff;
  font-family: Arial, sans-serif;
  font-size: 0.85rem;
  padding: 7px 8px;
  color-scheme: dark;
}

.filtros__fecha:focus {
  outline: none;
  border-color: #66c0f4;
}

.filtros__limpiar {
  background: none;
  border: none;
  padding: 0;
  color: #66c0f4;
  font-family: Arial, sans-serif;
  font-size: 0.8rem;
  cursor: pointer;
}

.filtros__limpiar:hover {
  text-decoration: underline;
}

/* Tablet y celular: los dos paneles quedan uno al lado del otro */
@media (max-width: 1100px) {
  .filtros {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .filtros__panel {
    flex: 1 1 240px;
  }
}
</style>