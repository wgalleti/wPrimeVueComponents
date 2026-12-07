<script setup lang="ts">
import { computed } from 'vue'
import type { FrequencyState } from '@/types/viz'

/**
 * Pontos de frequência: uma ficha por ocorrência (aula, plantão). Cheio é presença, hachurado é
 * falta, tracejado é cancelada e vazio (`null`) é o que ainda não aconteceu — o estado vai pela
 * forma além da cor. A descrição conta presenças sobre as ocorrências que valem (sem canceladas
 * nem futuras).
 */
const props = withDefaults(
  defineProps<{
    values: (FrequencyState | null)[]
    /** Pontos por linha; sem ele, uma fila só. */
    columns?: number
    /** Prefixo da descrição acessível ("Frequência de maio"). */
    label?: string
    /** Nome da ocorrência na descrição ("6 de 8 aulas"). */
    unit?: string
  }>(),
  { unit: 'aulas' },
)

const presentes = computed(() => props.values.filter((v) => v === 'present').length)
const validas = computed(() => props.values.filter((v) => v === 'present' || v === 'missed').length)
const descricao = computed(
  () => `${props.label ? `${props.label}: ` : ''}${presentes.value} de ${validas.value} ${props.unit}`,
)
</script>

<template>
  <div
    class="w-frequency-dots"
    :class="{ 'w-frequency-dots--grid': columns }"
    :style="columns ? { '--w-dots-cols': columns } : undefined"
    role="img"
    :aria-label="descricao"
  >
    <i
      v-for="(v, i) in values"
      :key="i"
      class="w-frequency-dots__dot"
      :class="`w-frequency-dots__dot--${v ?? 'pending'}`"
    />
  </div>
</template>
