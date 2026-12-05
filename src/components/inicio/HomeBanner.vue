<script setup lang="ts">
// Banner del inicio para invitados: invita a iniciar sesión.
// Si ya hay sesión iniciada, no se muestra.
import { useSesion } from '../../composables/usesesion'

defineProps<{
  imagen: string
}>()

// abrirAuth abre la ventana de inicio de sesión / registro (la misma que el icono de usuario)
const { usuarioActual, abrirAuth } = useSesion()
</script>

<template>
  <section v-if="!usuarioActual" class="banner">
    <div class="banner__box">
      <div class="banner__text">
        <h2 class="banner__title">Compra y reserva con tu cuenta</h2>
        <p class="banner__description">
          Inicia sesión o regístrate para comprar juegos y reservar los próximos lanzamientos.
        </p>
        <button class="banner__button" @click="abrirAuth">Iniciar sesión</button>
      </div>

      <img class="banner__image" :src="imagen" alt="" />
    </div>
  </section>
</template>

<style scoped>
.banner {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 20px;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
}
 
.banner__box {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 150px;
  border-radius: 4px;
  overflow: hidden;
  background: linear-gradient(90deg, #5b2f7a 0%, #3f5a8c 55%, #2a6f9a 100%);
}
 
.banner__text {
  position: relative;
  z-index: 1;
  padding: 24px 32px;
  max-width: 60%;
}
 
.banner__title {
  margin: 0 0 6px;
  color: #ffffff;
  font-size: 1.4rem;
}
 
.banner__description {
  margin: 0 0 14px;
  color: #e6edf3;
  font-size: 1rem;
}
 
.banner__button {
  background: #1a9fff;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.9rem;
  border: none;
  border-radius: 3px;
  padding: 10px 18px;
  cursor: pointer;
}
 
.banner__button:hover {
  background: #4db5ff;
}
 
/* La imagen se va desvaneciendo hacia la izquierda */
.banner__image {
  position: absolute;
  top: 0;
  right: 0;
  width: 45%;
  height: 100%;
  object-fit: cover;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 60%);
  mask-image: linear-gradient(to right, transparent, #000 60%);
}
 
/* Celulares: el texto ocupa todo el ancho y la imagen queda de fondo, más tenue */
@media (max-width: 700px) {
  .banner {
    padding: 0 12px;
  }
 
  .banner__text {
    max-width: 100%;
    padding: 20px 16px;
  }
 
  .banner__title {
    font-size: 1.2rem;
  }
 
  .banner__image {
    width: 100%;
    opacity: 0.3;
  }
}
</style>
 