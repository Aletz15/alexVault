<script setup lang="ts">
//Formulario inicio sesion (correo/contaseña)
import {reactive,ref} from 'vue'
import type { LoginForm, User} from '../interfaces/user.interface.ts'
import {loginUser} from '../data/users.ts'

// Eventos que le avisa al padre en AuthModal
const emit = defineEmits<{
    (x: 'logueado', user: User): void
    (x: 'registro'): void
}>()

const loginForm = reactive<LoginForm>({
    correo: '',
    contraseña: '',
})

const error = ref('')

const mostrarContraseña = ref(false)

function enviar() {
    if (!loginForm.correo.trim() || !loginForm.contraseña) {
        error.value = 'Completa todos los campos'
        return
    }

    try{
        const user = loginUser(loginForm)
        //mandamos usuario found al padre
        emit('logueado', user)
    } catch (e) {
        //entra el error de correo o contraseña incorrecto
        error.value = (e as Error).message
    }
}
</script>

<template>
    <form class="modal__form" @submit.prevent="enviar">
        <h2 class="modal__title">Iniciar sesion</h2>

        <label class="modal__field">Correo electronico
            <input v-model="loginForm.correo" type="correo" />
        </label>

        <label class="modal__field">Contraseña
            <span class="contraseña">
            <input v-model="loginForm.contraseña" :type="mostrarContraseña ? 'text' : 'password'"  />
            <button type="button" class="contraseña__ojo" :title="mostrarContraseña ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            :aria-label="mostrarContraseña ? 'Ocultar contraseña' : 'Mostrar contraseña'"
             @click="mostrarContraseña = !mostrarContraseña">
               <!-- Ojo -->
          <img class="contraseña__icono" :src="mostrarContraseña ? '/icons/ojo-tachado.png' : '/icons/ojo.png'" alt="" />
        </button>
            </span>
        </label>

        <p v-if="error" class="modal__error">{{ error }}</p>

        <button type="submit" class="modal__submit">Iniciar Sesion</button>

        <p class="modal__switch">¿No tienes cuenta?
            <button type="button" class="modal__link" @click="emit('registro'); console.log('Registrarse')">Registrate</button>
        </p>
    </form>
</template>

<style scoped>
/* Contenedor del campo de contraseña: el ojito va encima, a la derecha del campo */
.contraseña {
  position: relative;
  display: flex;
  align-items: center;
}
 
.contraseña input {
  flex: 1;
  min-width: 0;
  padding-right: 44px; /* deja espacio para que el texto no quede debajo del ojito */
  box-sizing: border-box;
}
 
.contraseña__ojo {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  padding: 4px;
  border: none;
  background: none;
  cursor: pointer;
}
 
/* La imagen del ojo es blanca: opacity la deja grisácea y al pasar el mouse se ve completa */
.contraseña__icono {
  display: block;
  width: 20px;
  height: 20px;
  opacity: 0.55;
  transition: opacity 0.2s ease;
}
 
.contraseña__ojo:hover .contraseña__icono {
  opacity: 1;
}
 
.contraseña__ayuda {
  display: block;
  margin-top: 6px;
  color: #8f98a0;
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.3;
}
</style>
 