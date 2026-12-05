import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CatalogView from '../views/CatalogView.vue'
import NovedadesView from '../views/NovedadesView.vue'
import ProximosView from '../views/ProximosView.vue'
import GameDetails from '../components/GameDetails.vue'
import CarritoPage from '../components/CarritoPage.vue'
import CalendarioView from '../views/CalendarioView.vue'
import OfertasView from '../views/OfertasView.vue'
import BibliotecaView from '../views/BibliotecaView.vue'
import WishlistView from '../views/WishlistView.vue'
import HistorialView from '../views/HistorialView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  // Las tres rutas muestran CatalogView cada una recibe más datos por la url 
  // props: true,  /mycounter2/:id/:nombre
  { path: '/categorias', name: 'categorias', component: CatalogView },
  { path: '/categorias/:categoriaId', name: 'categoria', component: CatalogView, props: true },
  // El juego sirve para volver desde el detalle al mismo juego del carrusel
  { path: '/categorias/:categoriaId/:juegoId', name: 'categoriaJuego', component: CatalogView, props: true },
  { path: '/novedades', name: 'novedades', component: NovedadesView },
  { path: '/proximos', name: 'proximos', component: ProximosView },
  { path: '/juego/:gameId', name: 'juego', component: GameDetails, props: true },
  //volver calendario
  { path: '/juego/:gameId/:calendario', name: 'juegoDesdeCalendario', component: GameDetails, props: true },
  { path: '/carrito', name: 'carrito', component: CarritoPage },
  { path: '/calendario', name: 'calendario', component: CalendarioView },
  { path: '/ofertas', name: 'ofertas', component: OfertasView },
  //Biblioteca
  {path: '/biblioteca', name: 'biblioteca', component: BibliotecaView },
  //Wishlist
  {path: '/wishlist', name: 'wishlist', component: WishlistView },
  //Historial
  {path: '/historial', name: 'historial', component: HistorialView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router