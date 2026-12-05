<script setup lang="ts">
// Música de fondo: suena en loop mientras estás en la tienda y se pausa sola
// cuando se reproduce un video (tráiler de un juego). Cuando el video para, vuelve a sonar.
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { musica } from '../data/musica'

const route = useRoute()

// El <audio> del template
const audio = ref<HTMLAudioElement | null>(null)

// ¿Hay algún <video> sonando? (carrusel, detalle del juego...) Los que están en mute no cuentan
function hayVideoConSonido(): boolean {
  const videos = document.querySelectorAll('video')
  for (const video of videos) {
    if (!video.paused && !video.muted && !video.ended) return true
  }
  return false
}

// Decide si la música suena o se pausa. Se llama cada vez que algo cambia
function revisar() {
  if (!audio.value) return

  if (hayVideoConSonido()) {
    audio.value.pause()
  } else {
    // play() devuelve una promesa; si el navegador la bloquea (nadie ha tocado la página) falla,
    // y no pasa nada: se vuelve a intentar con la primera interacción
    audio.value.play().catch(() => {})
  }
}

// Los navegadores no dejan sonar nada hasta que la persona toca la página una vez.
// Cuando eso pasa (clic, tecla o toque) se vuelve a intentar
const INTERACCIONES = ['click', 'keydown', 'touchstart']

function alInteractuar() {
  revisar()
  for (const nombre of INTERACCIONES) {
    document.removeEventListener(nombre, alInteractuar)
  }
}

onMounted(() => {
  if (!audio.value) return
  audio.value.volume = musica.volumen

  // Intenta sonar desde que entras a la página
  revisar()

  for (const nombre of INTERACCIONES) {
    document.addEventListener(nombre, alInteractuar)
  }

  // play / pause / ended no "burbujean", por eso se escuchan en la fase de captura (true)
  document.addEventListener('play', revisar, true)
  document.addEventListener('pause', revisar, true)
  document.addEventListener('ended', revisar, true)
})

// Al cambiar de página los <video> se destruyen sin avisar: se vuelve a revisar
watch(
  () => route.fullPath,
  () => setTimeout(revisar, 400),
)

onBeforeUnmount(() => {
  for (const nombre of INTERACCIONES) {
    document.removeEventListener(nombre, alInteractuar)
  }
  document.removeEventListener('play', revisar, true)
  document.removeEventListener('pause', revisar, true)
  document.removeEventListener('ended', revisar, true)
})
</script>

<template>
  <!-- Sin controles: no se ve nada en la página -->
  <audio ref="audio" :src="musica.src" loop preload="auto"></audio>
</template>