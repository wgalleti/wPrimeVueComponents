<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { useInteractiveCard } from '@/utils/interactiveCard'
import type { QuestionCardTone } from '@/types/viz'

/**
 * Cartão-pergunta: o cartão que abre cada bloco do Início e responde "o que preciso saber agora?".
 * `title` é a resposta curta, `question` a linha de apoio (a pergunta que ele responde). Tom
 * `dark` é o cartão principal, `soft` o suave e `highlight` o destaque único da região. Com `to`
 * vira link; com `@click`, botão de teclado; sem nenhum dos dois é uma `section` estática.
 * Na grade, `--w-col-span` (por `:style`) escolhe quantas colunas ele ocupa.
 */
const props = withDefaults(
  defineProps<{
    title: string
    /** Linha de apoio sob o título. */
    question?: string
    tone?: QuestionCardTone
    /** Destino ao clicar: o cartão vira um RouterLink (exige vue-router). */
    to?: RouteLocationRaw
    /** Nível do título (1 a 6). */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  }>(),
  { tone: 'default', headingLevel: 3 },
)

const emit = defineEmits<{
  /** Clique ou Enter/Espaço. Com listener (ou `to`) o cartão fica focável. */
  click: [event: MouseEvent | KeyboardEvent]
}>()

const { binding } = useInteractiveCard((event) => emit('click', event))
const root = () => {
  const b = binding(props.to)
  return b.is === 'article' ? { ...b, is: 'section' } : b
}
const id = `w-question-${Math.random().toString(36).slice(2, 8)}`
const heading = computed(() => `h${props.headingLevel}`)
</script>

<template>
  <component
    :is="root().is"
    v-bind="root().attrs"
    class="w-question-card"
    :class="[`w-question-card--${tone}`, { 'w-question-card--interactive': root().interactive }]"
    :aria-labelledby="id"
  >
    <div class="w-question-card__head">
      <div class="w-question-card__titles">
        <component :is="heading" :id="id" class="w-question-card__title">{{ title }}</component>
        <p v-if="question" class="w-question-card__question">{{ question }}</p>
      </div>
      <div v-if="$slots.aside" class="w-question-card__aside"><slot name="aside" /></div>
    </div>
    <div v-if="$slots.default" class="w-question-card__body"><slot /></div>
    <div v-if="$slots.actions" class="w-question-card__actions"><slot name="actions" /></div>
  </component>
</template>
