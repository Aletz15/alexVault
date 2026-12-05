<script setup lang="ts">
// Página de Novedades (ruta /novedades): próximos lanzamientos, juegos destacados y mejor puntuados
import HomeNovedades from '../components/inicio/HomeNovedades.vue'
import RecommendedGames from '../components/RecommendedGames.vue'
import { proximosLanzamientos, juegosMejorPuntuados } from '../data/novedades'
import { novedadesDestacadas } from '../data/inicio'
import RevealContent from '../components/RevealContent.vue'
</script>

<template>
  <div class="pagina">
    <RevealContent>
    <HomeNovedades :proximos="proximosLanzamientos" :destacados="novedadesDestacadas" />
    </RevealContent>
    
    <RevealContent>
    <RecommendedGames :games="juegosMejorPuntuados" title="Mejor puntuados" />
    </RevealContent>
  </div>
</template>

<style scoped>
.pagina {
  display: flex;
  flex-direction: column;
  gap: 48px;
  padding-top: 32px;
}
</style>