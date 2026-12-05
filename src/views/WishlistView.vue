<script setup lang="ts">
// Lista de deseados (ruta /wishlist): juegos guardados con el corazón. Solo con sesión iniciada.
import { ref, computed } from 'vue'
import { getGameById } from '../data/games'
import { categories } from '../data/categories'
import { useSesion } from '../composables/usesesion'
import { useWishlist } from '../composables/usewishlist'
import { useCarrito } from '../composables/usecarrito'
import { useBiblioteca } from '../composables/usebiblioteca'
import PrecioTag from '../components/PrecioTag.vue'
import FiltroCategorias from '../components/FiltroCategorias.vue'

const { usuarioActual, abrirAuth } = useSesion()
const { wishlist, alternarWishlist } = useWishlist()
const { agregarAlCarrito } = useCarrito()
const { estaEnBiblioteca } = useBiblioteca()

// Filtro del icono de las rayitas ('todos' = sin filtro) y orden de la lista
const filtro = ref('todos')
const orden = ref('reciente')

// Opciones del menú: Todos + categorías + En oferta + Preventa
const opciones = [
  { id: 'todos', titulo: 'Todos' },
  ...categories.map((cat) => ({ id: cat.id, titulo: cat.title })),
  { id: 'oferta', titulo: 'En oferta' },
  { id: 'preventa', titulo: 'Preventa' },
]

// De ids a juegos completos, en el orden en que se agregaron (igual que porIds en inicio.ts)
const juegos = computed(() => wishlist.value.map((id) => getGameById(id)!))

// Aplica el filtro y luego el orden. [...lista] hace una copia para no alterar el original
const juegosMostrados = computed(() => {
  const filtrados = juegos.value.filter((game) => {
    if (filtro.value === 'todos') return true
    if (filtro.value === 'oferta') return !!game.descuento
    if (filtro.value === 'preventa') return !!game.esProximo
    return game.category === filtro.value
  })

  if (orden.value === 'descuento') {
    return [...filtrados].sort((a, b) => (b.descuento ?? 0) - (a.descuento ?? 0))
  }
  return filtrados
})
</script>

<template>
  <!--Lista de deseados-->
  <section class="coleccion">
    <p class="coleccion__breadcrumb">
      <RouterLink to="/" class="coleccion__crumb">Inicio</RouterLink> &gt; Lista de deseados
    </p>

    <!-- Sin sesión no hay lista -->
    <template v-if="!usuarioActual">
      <h1 class="coleccion__title">Lista de deseados</h1>
      <div class="coleccion__aviso">
        <p>Inicia sesión para guardar tus juegos favoritos.</p>
        <button class="coleccion__boton" @click="abrirAuth">Iniciar sesión</button>
      </div>
    </template>

    <template v-else>
      <div class="coleccion__header">
        <div>
          <h1 class="coleccion__title">Lista de deseados</h1>
          <p class="coleccion__text">
            <template v-if="filtro === 'todos'">
              {{ juegos.length }} {{ juegos.length === 1 ? 'juego' : 'juegos' }}
            </template>
            <template v-else>{{ juegosMostrados.length }} de {{ juegos.length }} juegos</template>
          </p>
        </div>

        <div v-if="juegos.length" class="coleccion__controles">
          <label class="coleccion__orden">
            Ordenar por
            <select v-model="orden" class="coleccion__select">
              <option value="reciente">Agregados recientemente</option>
              <option value="descuento">Mayor descuento</option>
            </select>
          </label>

          <FiltroCategorias :opciones="opciones" :activo="filtro" @cambiar="filtro = $event" />
        </div>
      </div>

      <ul v-if="juegosMostrados.length" class="deseos__lista">
        <li v-for="game in juegosMostrados" :key="game.id" class="deseos__item">
          <RouterLink :to="{ name: 'juego', params: { gameId: game.id } }" class="deseos__enlace">
            <img class="deseos__cover" :src="game.cover" :alt="game.title" />
            <div class="deseos__info">
              <span class="deseos__nombre">{{ game.title }}</span>
              <span v-if="game.esProximo" class="coleccion__tag">PREVENTA</span>
            </div>
          </RouterLink>

          <PrecioTag :price="game.price" :descuento="game.descuento" />

          <div class="deseos__botones">
            <span v-if="estaEnBiblioteca(game.id)" class="deseos__owned">&#10003; En tu biblioteca</span>
            <button v-else class="coleccion__boton coleccion__boton--verde" @click="agregarAlCarrito(game.id)">
              {{ game.esProximo ? 'Reservar' : 'Añadir al carrito' }}
            </button>
            <button class="deseos__quitar" @click="alternarWishlist(game.id)">Quitar</button>
          </div>
        </li>
      </ul>

      <!-- Hay juegos, pero ninguno cumple el filtro -->
      <div v-else-if="juegos.length" class="coleccion__aviso">
        <p>Ningún juego de tu lista cumple este filtro.</p>
        <button class="coleccion__boton" @click="filtro = 'todos'">Quitar filtro</button>
      </div>

      <!-- Lista vacía -->
      <div v-else class="coleccion__aviso">
        <p>Aún no guardas juegos. Toca el corazón en la página de un juego.</p>
        <RouterLink to="/ofertas" class="coleccion__boton">Ver ofertas</RouterLink>
      </div>
    </template>
  </section>
</template>

<style scoped>
.coleccion {
  max-width: 1300px;
  margin: 0 auto;
  padding: 24px 20px 60px;
  font-family: Arial, sans-serif;
  text-align: left;
}

.coleccion__breadcrumb {
  margin: 0 0 8px;
  color: #8f98a0;
  font-size: 0.8rem;
}

.coleccion__crumb {
  color: #ffffff;
  text-decoration: none;
}

.coleccion__crumb:hover {
  text-decoration: underline;
}

.coleccion__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #2a475e;
}

.coleccion__title {
  margin: 0 0 6px;
  color: #ffffff;
  font-size: 2rem;
  letter-spacing: 2px;
  text-transform: uppercase;
}

.coleccion__text {
  margin: 0;
  color: #8f98a0;
  font-size: 0.95rem;
}

.coleccion__controles {
  display: flex;
  align-items: center;
  gap: 14px;
}

.coleccion__orden {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #8f98a0;
  font-size: 0.85rem;
}

.coleccion__select {
  height: 42px;
  padding: 0 10px;
  background: #16202d;
  border: 1px solid #2a475e;
  border-radius: 4px;
  color: #ffffff;
  font-size: 0.85rem;
  cursor: pointer;
}

.coleccion__select:hover {
  border-color: #66c0f4;
}

.coleccion__aviso {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 24px;
  background: rgba(22, 32, 45, 0.75);
  border: 1px dashed #2a475e;
  border-radius: 6px;
  color: #c7d5e0;
}

.coleccion__boton {
  display: inline-block;
  text-decoration: none;
  border: none;
  cursor: pointer;
  background: #1a9fff;
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 10px 18px;
  border-radius: 3px;
  transition: background 0.2s ease;
}

.coleccion__boton:hover {
  background: #4db5ff;
}

/* Verde de "Añadir al carrito" como en Steam */
.coleccion__boton--verde {
  background: #588a1b;
}

.coleccion__boton--verde:hover {
  background: #739c1a;
}

.coleccion__tag {
  display: inline-block;
  align-self: flex-start;
  padding: 3px 9px;
  border-radius: 3px;
  background: #66c0f4;
  color: #0f141c;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.deseos__lista {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.deseos__item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: 12px;
  background: rgba(22, 32, 45, 0.75);
  backdrop-filter: blur(4px);
  border: 1px solid #2a475e;
  border-radius: 6px;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.deseos__item:hover {
  border-color: #66c0f4;
  background: rgba(27, 40, 56, 0.9);
}

.deseos__enlace {
  flex: 1 1 280px;
  display: flex;
  align-items: center;
  gap: 14px;
  text-decoration: none;
}

.deseos__cover {
  width: 170px;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  border-radius: 3px;
}

.deseos__info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.deseos__nombre {
  color: #ffffff;
  font-size: 1.05rem;
  font-weight: 700;
}

.deseos__botones {
  display: flex;
  align-items: center;
  gap: 10px;
}

.deseos__owned {
  color: #a4d007;
  font-size: 0.9rem;
  font-weight: 700;
}

.deseos__quitar {
  border: 1px solid #2a475e;
  background: none;
  color: #c7d5e0;
  font-size: 0.9rem;
  padding: 10px 16px;
  border-radius: 3px;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.deseos__quitar:hover {
  color: #ffffff;
  border-color: #66c0f4;
}

@media (max-width: 700px) {
  .coleccion__title {
    font-size: 1.5rem;
  }

  .deseos__cover {
    width: 120px;
  }

  .deseos__botones {
    width: 100%;
  }
}
</style>