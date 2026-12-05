<script setup lang="ts">
// Caja de precio: ocupa TODO el ancho de su contenedor padre y el precio va centrado.
// "MX" (pesos mexicanos) se muestra chiquito y separado del monto: MX $1,499.00
// Con descuento se agrega la etiqueta verde (-20%) a la izquierda.
// Se usa en Destacados, en los cuadritos de categorías y en "Mejor puntuados".
// El tamaño del texto lo hereda: se cambia con font-size en el contenedor.
import { precioFinal } from '../data/carrito'

defineProps<{
  price: string // como viene de games.ts: 'MX $1,499.00'
  descuento?: number
  compacto?: boolean // true: no muestra el precio original tachado (para espacios angostos)
}>()

// 'MX $1,499.00' -> '$1,499.00' (la moneda "MX" se pone aparte en el template)
function montoDe(precio: string): string {
  return precio.replace('MX ', '')
}
</script>

<template>
  <div class="caja">
    <span v-if="descuento" class="caja__descuento">-{{ descuento }}%</span>

    <span class="caja__precio">
      <span v-if="descuento && !compacto" class="caja__original">{{ montoDe(price) }}</span>
      <span class="caja__moneda">MX</span>
      <span class="caja__monto">{{ montoDe(descuento ? precioFinal(price, descuento) : price) }}</span>
    </span>
  </div>
</template>

<style scoped>
/* width: 100% = todo el ancho del padre; el precio se centra en el espacio que queda */
.caja {
  display: flex;
  align-items: stretch;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  background: #0f141c;
  color: #ffffff;
  font-family: Arial, sans-serif;
  white-space: nowrap;
}

.caja__descuento {
  flex-shrink: 0; /* la etiqueta nunca se recorta: siempre se ve completo "-20%" */
  display: flex;
  align-items: center;
  padding: 0 8px;
  background: #a4d007;
  color: #1b2838;
  font-size: 0.95em;
  font-weight: 700;
}

.caja__precio {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 8px;
}

.caja__original {
  color: #738895;
  font-size: 0.8em;
  text-decoration: line-through;
}

/* "MX" chiquito y tenue, separado del monto */
.caja__moneda {
  color: #8f98a0;
  font-size: 0.7em;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.caja__monto {
  font-weight: 700;
}
</style>