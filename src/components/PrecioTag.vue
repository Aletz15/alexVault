<script setup lang="ts">
//etiqueta descuento, caja oscura precio src y final
import { precioFinal } from '../data/carrito'

defineProps<{
  price: string
  descuento?: number
  compacto?: boolean //no tacha prec
  caja?: boolean // no descuento precio trambien dentro caja oscura
}>()
</script>

<template>
  <span class="precio">
    <template v-if="descuento">
      <span class="precio__descuento">-{{ descuento }}%</span>
      <span class="precio__textos">
        <span v-if="!compacto" class="precio__original">{{ price }}</span>
        <span class="precio__final">{{ precioFinal(price, descuento) }}</span>
      </span>
    </template>

    <!-- sin descuento con caja oscura /no descuento -->
    <span v-else-if="caja" class="precio__textos"> {{ price }}</span>

    <!-- Sin descuento solo se ve el precio normal -->
    <template v-else>{{ price }}</template>
  </span>
</template>

<style scoped>
.precio {
  display: inline-flex;
  align-items: stretch;
  white-space: nowrap;
}

/* Etiqueta verde: ocupa toda la altura y queda pegada a la caja oscura */
.precio__descuento {
  display: flex;
  align-items: center;
  background: #a4d007;
  color: #1b2838;
  font-size: 1.05em;
  font-weight: 700;
  padding: 5px 8px;
}

.precio__textos {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #0f141c;
  color: #ffffff;
  padding: 5px 8px;
}

.precio__original {
  color: #738895;
  font-size: 0.85em;
  font-weight: 400;
  text-decoration: line-through;
}
</style>