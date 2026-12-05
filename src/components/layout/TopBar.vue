<script setup lang="ts">
// Barra de arriba: logo, nombre del sitio y botón de cuenta
import type { User } from '../../interfaces/user.interface'
import { ref, computed } from 'vue'

import { useProximoEvento } from '../../composables/useproximoevento'
import EventoCountdown from '../EventoCountdown.vue'
import { useSesion } from '../../composables/usesesion.ts'

// usuario es null cuando nadie ha iniciado sesión (modo invitado)
const props = defineProps<{
  usuario: User | null
  cantidadCarrito: number
  cantidadBiblioteca: number // Biblioteca
  cantidadWishlist: number // Lista de deseados
  cantidadHistorial: number
}>()

const emit = defineEmits<{
  (x: 'open-auth'): void
  (x: 'logout'): void
}>()

const { avisarCarrito } = useSesion()

//cuenta regresiva countdown
const {proximoEvento, cuenta} = useProximoEvento()
const detalleAbierto = ref(false)

//true mientras el mouse esta encima del usuario se vera el menu con cerra sesion
const menuAbierto = ref(false)

// Si ya hay sesión, el icono no abre la ventana de login
function clickCuenta() {
  if (!props.usuario) {
    emit('open-auth')
  } else {
    menuAbierto.value = !menuAbierto.value
  }
}

// Letra que va dentro del círculo del perfil (la inicial del nombre)
const inicial = computed(() => props.usuario?.nombre.charAt(0).toUpperCase() ?? '')

function salir(){
  menuAbierto.value = false
  emit('logout')
}
</script>

<template>
  <header class="topbar">
    <div class="topbar__brand">
      <!-- Logo y nombre llevan al inicio (ruta /) -->
      <RouterLink to="/" class="topbar__home">
        <img src="/icons/Alogo.png" alt="AlexVault" class="topbar__logo" />
        <span class="topbar__name">AlexVault</span>
      </RouterLink>

      <div class="topbar__account">
        <!-- cuenta regresiva / con card mouse encima-->
        <button
          v-if="usuario && proximoEvento"
          class="topbar__countdown"
          :title="proximoEvento.nombre"
          @click="detalleAbierto = true"
        >
          <span class="topbar__countdown-label">Próximo evento</span>
          <span class="topbar__countdown-time">{{ cuenta }}</span>
        </button>

        <EventoCountdown
          v-if="usuario && detalleAbierto && proximoEvento"
          :evento="proximoEvento"
          @close="detalleAbierto = false"
        />
         <!-- Al pasar el mouse por el usuario se despliega el menú (solo con sesión iniciada) -->
        <div class="topbar__user" @mouseenter="menuAbierto = true" @mouseleave="menuAbierto = false">
          <button class="topbar__login" aria-label="Iniciar sesión o registrarse" @click="clickCuenta">
            <img src="/icons/user.svg" alt="" class="topbar__login-icon" />
          </button>

        <!-- Solo se muestra con sesión iniciada -->
        <span v-if="usuario" class="topbar__username">{{ usuario.username }}</span>

        <div v-if="usuario && menuAbierto" class="topbar__menu">
          <!-- Perfil: avatar con la inicial + nombre + correo -->
          <div class="topbar__perfil">
            <span class="topbar__avatar">{{ inicial }}</span>
            <div class="topbar__perfil-datos">
              <p class="topbar__menu-nombre">{{ usuario.nombre }} {{ usuario.apellido }}</p>
              <p class="topbar__menu-correo">{{ usuario.correo }}</p>
            </div>
          </div>

          <!--Biblioteca -->
          <RouterLink to="/biblioteca" class="topbar__menu-link" @click="menuAbierto = false">
            <svg class="topbar__menu-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
              <rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" />
              <rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" />
            </svg>
            <span class="topbar__menu-texto">Mi biblioteca</span>
            <span class="topbar__menu-count">{{ cantidadBiblioteca }}</span>
          </RouterLink>

          <!--Lista de deseados-->
          <RouterLink to="/wishlist" class="topbar__menu-link" @click="menuAbierto = false">
            <svg class="topbar__menu-icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
            </svg>
            <span class="topbar__menu-texto">Lista de deseados</span>
            <span class="topbar__menu-count">{{ cantidadWishlist }}</span>
          </RouterLink>

          <!-- Historial compras-->
          <RouterLink to="/historial" class="topbar__menu-link" @click="menuAbierto= false">
            <img class="topbar__menu-icono" src="/icons/historial.png" alt="" />
            <span class="topbar__menu-texto">Historial de compras</span>
            <span class="topbar__menu-count">{{  cantidadHistorial }}</span>
          </RouterLink>

          <button class="topbar__menu-salir" @click="salir">
           <img class="topbar__menu-icono" src="/icons/salir.png" alt="" />
            Cerrar sesión
          </button>
        </div>
      </div>

        <!--Carrito-->
        <RouterLink v-if="usuario" to="/carrito" class="topbar__cart" aria-label="Abrir carrito">
          <img src="/icons/cart.svg" alt="" class="topbar__cart-icon" />
          <span v-if="cantidadCarrito > 0" class="topbar__cart-count">{{ cantidadCarrito }}</span>
        </RouterLink>
        <button v-else class="topbar__cart" aria-label="Abrir carrito" @click="avisarCarrito">
          <img src="/icons/cart.svg" alt="" class="topbar__cart-icon" />
        </button>

      </div>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: 88px;
  background: #0f141c;
  display: flex;
  align-items: center;
  /* para que el menú del usuario se vea por encima de la barra de abajo */
  position: relative;
  z-index: 100;
}
 
.topbar__brand {
  max-width: 1300px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 14px;
}
 
/* RouterLink se convierte en <a>: le quitamos el subrayado y juntamos logo + nombre */
.topbar__home {
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
}
 
.topbar__logo {
  height: 52px;
  width: 52px;
  object-fit: contain;
  filter: brightness(0) invert(1);
}
 
.topbar__name {
  color: #ffffff;
  font-family: Arial, sans-serif;
  font-size: 1.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}
 
/* margin-left: auto empuja todo el bloque de cuenta hasta la derecha */
.topbar__account {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}
 
/* Contenedor del usuario: el menú se posiciona respecto a él */
.topbar__user {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
}
 
/* Cuenta regresiva del próximo evento, a la izquierda del icono de usuario */
.topbar__countdown {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-right: 8px;
  padding: 6px 14px 6px 8px;
  background: linear-gradient(135deg, rgba(102, 192, 244, 0.16), rgba(27, 40, 56, 0.9));
  border: 1px solid #2a475e;
  border-radius: 999px;
  font-family: Arial, sans-serif;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

/* Al pasar el mouse el borde se ilumina */
.topbar__countdown:hover {
  border-color: #66c0f4;
  box-shadow: 0 0 18px rgba(102, 192, 244, 0.35);
}

.topbar__countdown-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(102, 192, 244, 0.18);
  color: #66c0f4;
}

.topbar__countdown-icono svg {
  width: 16px;
  height: 16px;
}

.topbar__countdown-datos {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  text-align: left;
}

.topbar__countdown-label {
  color: #9fb3c6;
  font-size: 0.62rem;
  letter-spacing: 0.8px;
  text-transform: uppercase;
}

/* Si el nombre es largo se corta con "..." */
.topbar__countdown-nombre {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
}

/* tabular-nums: los números tienen el mismo ancho y no "bailan" cada segundo */
.topbar__countdown-tiempo {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: #66c0f4;
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
}

.topbar__countdown-caja {
  padding: 3px 6px;
  background: #0f1a28;
  border: 1px solid #2a475e;
  border-radius: 4px;
  color: #ffffff;
  font-size: 0.95rem;
}

.topbar__countdown-unidad {
  margin-right: 2px;
}

/* Menú que sale debajo del usuario. El ::before es un puente invisible (para que no se
   cierre al bajar el mouse) y el ::after es la flechita que apunta al icono */
.topbar__menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 290px;
  box-sizing: border-box;
  background: linear-gradient(180deg, #1b2838 0%, #16202d 100%);
  border: 1px solid #2a475e;
  border-radius: 6px;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.6);
  font-family: Arial, sans-serif;
}
 
.topbar__menu::before {
  content: '';
  position: absolute;
  top: -8px;
  left: 0;
  right: 0;
  height: 8px;
}
 
.topbar__menu::after {
  content: '';
  position: absolute;
  top: -6px;
  right: 22px;
  width: 10px;
  height: 10px;
  background: #1b2838;
  border-top: 1px solid #2a475e;
  border-left: 1px solid #2a475e;
  transform: rotate(45deg);
}
 
/* Perfil: avatar + datos */
.topbar__perfil {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #2a475e;
}
 
.topbar__avatar {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #66c0f4, #1a9fff);
  color: #0f141c;
  font-size: 1.2rem;
  font-weight: 700;
}
 
/* min-width: 0 deja que el correo se acomode sin salirse del cuadro */
.topbar__perfil-datos {
  min-width: 0;
}
 
.topbar__menu-nombre {
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
}
 
.topbar__menu-correo {
  margin-top: 2px;
  color: #8f98a0;
  font-size: 0.78rem;
  overflow-wrap: anywhere;
}
 
/* Biblioteca y Lista de deseados: icono + texto + numerito */
.topbar__menu-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #c7d5e0;
  font-size: 0.9rem;
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
}
 
.topbar__menu-link:hover {
  background: #2a475e;
  color: #ffffff;
}
 
/* Las imágenes de los iconos son blancas: opacity las deja grisáceas y se iluminan al pasar el mouse */
.topbar__menu-icono {
  flex: none;
  width: 18px;
  height: 18px;
  opacity: 0.7;
  transition: opacity 0.15s ease;
}
 
.topbar__menu-link:hover .topbar__menu-icono,
.topbar__menu-salir:hover .topbar__menu-icono {
  opacity: 1;
}
 
.topbar__menu-texto {
  flex: 1;
}
 
.topbar__menu-count {
  min-width: 24px;
  padding: 2px 8px;
  box-sizing: border-box;
  border-radius: 10px;
  background: rgba(102, 192, 244, 0.15);
  color: #66c0f4;
  font-size: 0.75rem;
  font-weight: 700;
  text-align: center;
}
 
/* Cerrar sesión: fila discreta al final, se pone rojiza solo al pasar el mouse */
.topbar__menu-salir {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: none;
  border-top: 1px solid #2a475e;
  border-radius: 0 0 6px 6px;
  background: none;
  color: #8f98a0;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
 
.topbar__menu-salir:hover {
  background: rgba(229, 115, 110, 0.12);
  color: #e5736e;
}
 
.topbar__login {
  background: none;
  border: none;
  padding: 6px;
  display: flex;
  cursor: pointer;
  opacity: 0.75;
  transition: opacity 0.2s ease;
}
 
.topbar__login:hover {
  opacity: 1;
}
 
.topbar__login-icon {
  height: 30px;
  width: 30px;
}
 
.topbar__cart {
  position: relative;
  text-decoration: none;
  background: none;
  border: none;
  padding: 6px;
  display: flex;
  cursor: pointer;
  opacity: 0.75;
  transition: opacity 0.2s ease;
}
 
.topbar__cart:hover {
  opacity: 1;
}
 
.topbar__cart-icon {
  height: 26px;
  width: 26px;
}
 
/* El numerito encima del carrito */
.topbar__cart-count {
  position: absolute;
  top: -2px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  box-sizing: border-box;
  border-radius: 9px;
  background: #66c0f4;
  color: #0f141c;
  font-family: Arial, sans-serif;
  font-size: 0.7rem;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}
 
.topbar__username {
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #c7d5e0;
  font-family: Arial, sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
}
 
/* Pantallas medianas: se quita el nombre del evento para que quepa todo */
@media (max-width: 900px) {
  .topbar__countdown-datos {
    display: none;
  }
}

/* Celulares: barra más baja y letras más chicas para que quepa todo */
@media (max-width: 600px) {
  .topbar {
    height: 60px;
  }
 
  .topbar__brand {
    padding: 0 12px;
    gap: 8px;
  }
 
  .topbar__home {
    gap: 8px;
  }
 
  .topbar__logo {
    height: 36px;
    width: 36px;
  }
 
  .topbar__name {
    font-size: 1.2rem;
  }
 
  .topbar__username {
    max-width: 80px;
    font-size: 0.85rem;
  }

  /* En celular solo las cajitas del tiempo, sin icono ni textos */
  .topbar__countdown {
    margin-right: 2px;
    padding: 4px 8px;
  }

  .topbar__countdown-icono,
  .topbar__countdown-datos {
    display: none;
  }
}
</style>