<script setup lang="ts">
// Formulario de registro. Se muestra como ventana encima de la página.
import { reactive, ref } from 'vue'
import type { RegistroForm } from '../interfaces/user.interface'
import { registroUser } from '../data/users'

// Evento avisa al padre authmodal
const emit = defineEmits<{
  (x: 'login'): void
}>()

// Objeto reactivo tipado con la interfaz
const registroForm = reactive<RegistroForm>({
  nombre: '',
  apellido: '',
  username: '',
  fNacimiento: '',
  correo: '',
  numero: '',
  contraseña: '',
})

const error = ref('')
const registrado = ref(false)

//mostrar la contraseña como paginaspro
const mostrarContraseña = ref(false)

// Fecha de hoy en 'YYYY-MM-DD' para que no se pueda elegir una fecha futura
const hoy = new Date().toISOString().slice(0, 10)

// Devuelve el mensaje del primer error, o '' si todo está bien
function validar(): string {
  const { nombre, apellido, username, fNacimiento, correo, numero, contraseña } = registroForm

  if (
    !nombre.trim() ||
    !apellido.trim() ||
    !username.trim() ||
    !fNacimiento ||
    !correo.trim() ||
    !numero.trim() ||
    !contraseña
  ) {
    return 'Completa todos los campos'
  }
  if (!/^\S+@\S+\.\S+$/.test(correo.trim())) return 'El correo no es válido'
  if (!/^\d{10}$/.test(numero.trim())) return 'El teléfono debe tener 10 dígitos'
  if (fNacimiento > hoy) return 'La fecha de nacimiento no puede ser futura'
  if (contraseña.length < 8) return 'La contraseña debe tener al menos 8 caracteres'
  return ''
}

function enviar() {
  error.value = validar()
  if (error.value) return

  try {
    registroUser(registroForm)
    registrado.value = true
  } catch (e) {
    // Aquí cae el error de "correo ya registrado"
    error.value = (e as Error).message
  }
}
</script>

<template>
  <div v-if="registrado">
    <h2 class="modal__title">Cuenta Creada Correctamente</h2>
    <p class="modal__text">Bienvenido a AlexVault, {{ registroForm.username }}. Ya puedes iniciar sesion con tu correo y contraseña</p>
    <button class="modal__submit modal__submit--full" @click="emit('login')">Iniciar Sesion</button>
  </div>

  <!-- FORMULARIO -->
   <form v-else class="model__form" @submit.prevent="enviar">
    <h2 class="model__title">Crear Cuenta</h2>

    <div class="modal__row">
      <label class="modal__field">Nombre
        <input v-model="registroForm.nombre" type="text" />
      </label>
      <label class="modal__field">Apellido
        <input v-model="registroForm.apellido" type="text" />
      </label>
    </div>

    <label class="modal__field">Nombre de usuario
      <input v-model="registroForm.username" type="text"  />
    </label>

    <label class="modal__field">Fecha de nacimiento
      <input v-model="registroForm.fNacimiento" type="date" :max="hoy" />
    </label>

    <label class="modal__field">Correo electrónico
      <input v-model="registroForm.correo" type="email"  />
    </label>

    <label class="modal__field">Teléfono
      <input v-model="registroForm.numero" type="tel" inputmode="numeric" maxlength="10" placeholder="10 dígitos" />
    </label>

    <label class="modal__field">Contraseña
      <span class="contraseña">
        <input v-model="registroForm.contraseña" :type="mostrarContraseña ? 'text' : 'password'"  />
        <button type="button" class="contraseña__ojo" :title="mostrarContraseña ? 'Ocultar contraseña' : 'Mostrar Contraseña'" @click="mostrarContraseña = !mostrarContraseña">

        <!-- ojo tachado se puede ver-->
         <img class="contraseña__icono" :src="mostrarContraseña ? '/icons/ojo-tachado.png' : '/icons/ojo.png'" alt=""/>
        </button>
      </span>
      <small class="contraseña__ayuda">Mínimo 8 caracteres, con una mayúscula, un número y un símbolo (ej. 4Gu1la+)</small>
    </label>

    <p v-if="error" class="modal__error">{{ error }}</p>

    <button type="submit" class="modal__submit">Registrarme</button>

    <p class="modal__switch"> ¿Ya tienes cuenta?
      <button type="button" class="modal__link" @click="emit('login')">Inicia Sesion</button>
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
 
