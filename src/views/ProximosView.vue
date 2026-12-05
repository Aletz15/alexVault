<script setup lang="ts">
// Página de Próximos lanzamientos (ruta /proximos)
import UpcomingReleases from '../components/UpcomingReleases.vue'
import { proximosLanzamientos } from '../data/novedades'
import RevealContent from '../components/RevealContent.vue'
</script>

<template>
  <div class="pagina">
    <RevealContent>
      <UpcomingReleases :items="proximosLanzamientos" title="Próximos lanzamientos" />
    </RevealContent>
  </div>
</template>

<style scoped>
.pagina {
  padding-top: 32px;
}
</style>