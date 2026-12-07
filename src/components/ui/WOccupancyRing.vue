<script setup lang="ts">
import { computed } from 'vue'
import type { VizTone } from '@/types/viz'

/**
 * Anel de ocupação: `value` de `total` (vagas, lotação). O arco trava em 100%; acima disso o
 * anel fica no tom de perigo e a descrição acessível diz o número real ("26 de 24").
 */
const props = withDefaults(
  defineProps<{
    value: number
    total: number
    size?: 'sm' | 'md' | 'lg'
    /** Tom do arco. Sem ele: primário, e perigo quando `value` passa de `total`. */
    severity?: Exclude<VizTone, 'hatched'>
    /** Nome do que se mede ("Turma Kids"): vira o prefixo da descrição acessível. */
    label?: string
  }>(),
  { size: 'md' },
)

const fracao = computed(() =>
  props.total > 0 ? Math.min(1, Math.max(0, props.value / props.total)) : 0,
)
const acima = computed(() => props.total > 0 && props.value > props.total)
const tom = computed(() => props.severity ?? (acima.value ? 'danger' : 'primary'))
const descricao = computed(
  () => `${props.label ? `${props.label}: ` : ''}${props.value} de ${props.total}`,
)
</script>

<template>
  <div
    class="w-occupancy-ring"
    :class="[`w-occupancy-ring--${size}`, `w-viz-tone--${tom}`, { 'w-occupancy-ring--over': acima }]"
    role="img"
    :aria-label="descricao"
  >
    <svg class="w-occupancy-ring__svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <circle class="w-occupancy-ring__track" cx="50" cy="50" r="45" />
      <circle
        class="w-occupancy-ring__arc"
        cx="50"
        cy="50"
        r="45"
        pathLength="100"
        :stroke-dasharray="`${fracao * 100} 100`"
      />
    </svg>
    <span class="w-occupancy-ring__center" aria-hidden="true">
      <slot>{{ value }}</slot>
    </span>
  </div>
</template>
