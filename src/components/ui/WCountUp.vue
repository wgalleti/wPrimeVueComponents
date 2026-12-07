<script setup lang="ts">
import { computed } from 'vue'
import { useCountUp } from '@/composables/useCountUp'

/**
 * Número que conta até o valor. O leitor de tela recebe o valor final de uma vez (texto
 * oculto); a contagem em si é `aria-hidden`. Com movimento reduzido, mostra o final direto.
 */
const props = withDefaults(
  defineProps<{
    value: number
    /** Duração da contagem em ms. */
    duration?: number
    /** Como o número vira texto (moeda, percentual…). Padrão: inteiro em pt-BR. */
    format?: (n: number) => string
  }>(),
  { duration: 800 },
)

const texto = (n: number) =>
  props.format ? props.format(n) : Math.round(n).toLocaleString('pt-BR')

const atual = useCountUp(() => props.value, { duration: props.duration })
const final = computed(() => texto(props.value))
</script>

<template>
  <span class="w-count-up">
    <span class="w-count-up__final">{{ final }}</span>
    <span class="w-count-up__live" aria-hidden="true">{{ texto(atual) }}</span>
  </span>
</template>
