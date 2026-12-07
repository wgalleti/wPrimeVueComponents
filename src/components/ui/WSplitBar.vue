<script setup lang="ts">
import { computed } from 'vue'
import type { SplitSegment } from '@/types/viz'

/**
 * Barra dividida: um todo repartido em trechos proporcionais (presentes × faltas, entrada ×
 * saída do caixa). A largura de cada trecho é o seu `value`; o que é `hatched` aparece
 * hachurado — a forma diz o que a cor sozinha não diria.
 */
const props = defineProps<{
  segments: SplitSegment[]
  /** Nome do que a barra mede ("Chamada de hoje"): prefixo da descrição acessível. */
  label?: string
}>()

const visiveis = computed(() => props.segments.filter((s) => s.value > 0))
const descricao = computed(() => {
  const partes = visiveis.value.map((s) => `${s.value} ${s.label}`)
  const corpo = partes.length ? partes.join(', ') : 'sem dados'
  return props.label ? `${props.label}: ${corpo}` : corpo
})
</script>

<template>
  <div class="w-split-bar" role="img" :aria-label="descricao">
    <span
      v-for="(seg, i) in visiveis"
      :key="i"
      class="w-split-bar__segment"
      :class="`w-viz-tone--${seg.tone ?? 'primary'}`"
      :style="{ '--w-split-v': seg.value }"
    />
  </div>
</template>
