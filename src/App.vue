<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import TopBar from './components/layout/TopBar.vue'
import CategoriesNav from './components/layout/CategoriesNav.vue'
import ChatWidget from './components/chat/ChatWidget.vue'
import AuthModal from './components/AuthModal.vue'
import AgregadoModal from './components/AddedCart.vue'
import GameModal from './components/GameModal.vue'
import { categories } from './data/categories'
import { useSesion } from './composables/usesesion'
import { useCarrito } from './composables/usecarrito'
import Footer from './components/layout/Footer.vue'
import { useBiblioteca } from './composables/usebiblioteca'
import { useWishlist } from './composables/usewishlist'
import { useHistorial } from './composables/usehistorial.ts'
import { useModalJuego } from './composables/usemodaljuego'
//import MusicaFondo from './components/MusicaFondo.vue'

// La sesión y el carrito viven en composables (como useContador), así cualquier página los puede usar
const { usuarioActual, authAbierto, mensajeAuth, abrirAuth, cerrarAuth, iniciarSesion, cerrarSesion } =
  useSesion()
const { carrito, juegoAgregado, cerrarAgregado, vaciarCarrito } = useCarrito()
// Biblioteca
const { biblioteca, vaciarBiblioteca } = useBiblioteca()
// Lista de deseados
const { wishlist, vaciarWishlist } = useWishlist()
//Historial compras
const { compras, vaciarHistorial } = useHistorial()
// Modal del juego (video + ficha): juegoModalId es el juego que se está viendo, null = cerrado
const { juegoModalId, cerrarModalJuego } = useModalJuego()

// useRoute nos dice en qué ruta estamos (igual que en MyCounter.vue del profe)
const route = useRoute()

// Categoría resaltada en el menú: la de la ruta (/categorias/terror) o la primera si entramos a /categorias
const categoriaActiva = computed(() => {
  if (route.name === 'categorias') return categories[0].id
  const id = route.params.categoriaId as string | undefined
  return categories.some((c) => c.id === id) ? id : undefined
})

//paginas que llevan la misma imagen de fondo inicio y calendario
const conFondo = computed(
  () =>
    route.name === 'home' ||
    route.name === 'calendario' ||
    route.name === 'novedades' ||
    route.name === 'proximos'
)

// Ofertas tiene su propia imagen de fondo
const conFondoOfertas = computed(() => route.name === 'ofertas')

// ---------- Zoom automático ----------
// Antes el zoom era fijo (75% en toda pantalla grande), así que en una laptop la página se veía más
// grande que en un monitor y salía el scroll. Ahora el zoom se calcula con el ancho de la pantalla,
// para que la página se vea igual en cualquier computadora.
// 2560 es el ancho "de diseño": en una pantalla de 1920 da 0.75, igual que antes.
const ANCHO_DISENO = 2560
const ZOOM_MINIMO = 0.5 // por debajo de esto el texto ya no se lee
const ZOOM_MAXIMO = 1

function ajustarZoom() {
  const raiz = document.documentElement

  // Celular y tablet (1024px o menos): se queda el zoom 1 que ya pone el CSS
  if (window.innerWidth <= 1024) {
    raiz.style.removeProperty('--zoom')
    return
  }

  const zoom = Math.min(ZOOM_MAXIMO, Math.max(ZOOM_MINIMO, window.innerWidth / ANCHO_DISENO))
  raiz.style.setProperty('--zoom', zoom.toFixed(3))
}

onMounted(() => {
  ajustarZoom()
  window.addEventListener('resize', ajustarZoom)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', ajustarZoom)
})

function salir() {
  cerrarSesion()
  vaciarCarrito()
  vaciarBiblioteca()
  vaciarWishlist() // Lista de deseados
  vaciarHistorial()
  cerrarAgregado()
  cerrarModalJuego()
}
</script>

<template>
  <main class="app" :class="{ 'app--fondo': conFondo, 'app--ofertas': conFondoOfertas }">
    <!-- TopBar y menú (Navegar, Recomendaciones, Categorías) se quedan fijos arriba al hacer scroll -->
    <div class="app-header">
      <TopBar
        :usuario="usuarioActual"
        :cantidad-carrito="carrito.length"
        :cantidad-biblioteca="biblioteca.length"
        :cantidad-wishlist="wishlist.length"
        :cantidad-historial="compras.length"
        @open-auth="abrirAuth"
        @logout="salir"
      />

      <CategoriesNav :active-category-id="categoriaActiva" />
    </div>

    <!-- Aquí se muestra la página de la ruta: inicio, categorías, detalle de un juego o carrito.
         El :key hace que la página se vuelva a crear al cambiar de ruta (por ejemplo de un juego a otro) -->
  <div class="app-content">
    <RouterView :key="$route.fullPath" />
  </div>

  <Footer/>

    <!-- Chat de soporte flotante (simulado) -->
    <ChatWidget />
    <MusicaFondo />

    <!-- Modal del juego: video + ficha. Está antes del login y de "Agregado" para que ellos queden encima -->
    <GameModal
      v-if="juegoModalId"
      :key="juegoModalId"
      :game-id="juegoModalId"
      @close="cerrarModalJuego"
    />

    <AuthModal
      v-if="authAbierto"
      :aviso="mensajeAuth"
      @close="cerrarAuth"
      @logueado="iniciarSesion"
    />

    <!-- Ventana "¡Agregado a tu carrito!" -->
    <AgregadoModal
      v-if="juegoAgregado"
      :juego="juegoAgregado"
      :cantidad="carrito.length"
      @close="cerrarAgregado"
    />
  </main>
</template>

<style>
body {
  margin: 0;
  background: #171a21;
}

/* Columna que ocupa al menos toda la pantalla: la página (.app-content) crece y empuja
   el footer hasta abajo, así no queda a la mitad cuando la página tiene poco contenido */
/* NUEVO: en pantallas grandes la página se ve al 80% (como el zoom del navegador); en celular al 100% */
:root {
  --zoom: 1;
}

@media (min-width: 1025px) {
  :root {
    --zoom: 0.75;
  }
}

html {
  zoom: var(--zoom);
}

.app {
  /* CAMBIO: antes era 100vh. Con zoom hay que dividir entre --zoom para que siga ocupando toda la pantalla */
  min-height: calc(100vh / var(--zoom));
  display: flex;
  flex-direction: column;
}

.app-content {
  flex: 1;
}
/* FONDO PRINCIPAL */
.app--fondo{
  /* Imagen FondoT.jpg (va en la carpeta public, junto a fondo.png).
     La capa oscura de encima deja que se vea la imagen pero mantiene legibles las tarjetas y los textos.
     Si la quieres más visible baja los dos números (0.35 y 0.6); si estorba para leer, súbelos. */
  background:
    linear-gradient(180deg, rgba(15, 20, 28, 0.35) 0%, rgba(15, 20, 28, 0.6) 100%) center / cover fixed,
    url('/FondoFinal.jpg') center top / cover fixed #0f141c; /* el #0f141c del final es el color de respaldo mientras carga */
}

/* FONDO DE OFERTAS (FondoOfertas.jpg va en la carpeta public).
   La imagen ya es oscura, por eso la capa de encima es más ligera que en el fondo principal. */
.app--ofertas{
  background:
    linear-gradient(180deg, rgba(15, 20, 28, 0.2) 0%, rgba(15, 20, 28, 0.55) 100%) center / cover fixed,
    url('/FondoOfertas.jpg') center top / cover fixed #0f141c;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 40;
}
</style>