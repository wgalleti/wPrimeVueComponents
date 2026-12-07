<script setup lang="ts">
import { computed } from 'vue'
import Drawer from 'primevue/drawer'
import { useBreakpoint } from '@/composables/useBreakpoint'
import type { StackDrawerItem } from '@/types/viz'

/**
 * Gaveta de pilha: a ficha aberta sobre a ficha (aluno → responsável → cobrança). Mostra o item
 * do topo e uma trilha para voltar a qualquer nível. Sobre o `Drawer` do PrimeVue (foco preso,
 * Esc fecha, máscara). Com `position="right"` (padrão) vira folha de baixo até 839 px; com
 * `position="bottom"` é folha de baixo em qualquer largura.
 *
 * A pilha é do app: a trilha só emite `navigate(index)` e o app corta `stack`. `index` é o nível
 * pedido (0 = primeiro item); `-1` é a raiz (`rootLabel`).
 */
const props = withDefaults(
  defineProps<{
    stack: StackDrawerItem[]
    /** Nome do primeiro degrau da trilha, antes do primeiro item. */
    rootLabel?: string
    /** Nome da trilha para leitor de tela. */
    trailLabel?: string
    /** Lado de onde a gaveta abre. `bottom` é folha de baixo em qualquer largura (até 90dvh). */
    position?: 'right' | 'bottom'
    /** Alça visual no topo da folha de baixo (só decoração; não é arrastável). */
    handle?: boolean
  }>(),
  { rootLabel: 'Início', trailLabel: 'Trilha', position: 'right', handle: false },
)

const visible = defineModel<boolean>('visible', { default: false })

const emit = defineEmits<{
  /** Clique num degrau anterior da trilha (`-1` é a raiz). */
  navigate: [index: number]
  /** A gaveta fechou (Esc, máscara ou botão de fechar). */
  close: []
}>()

const { isRetrato } = useBreakpoint()
const embaixo = computed(() => props.position === 'bottom' || isRetrato.value)
const topo = computed(() => props.stack[props.stack.length - 1])

function atualizar(aberto: boolean) {
  visible.value = aberto
  if (!aberto) emit('close')
}
</script>

<template>
  <Drawer
    :visible="visible"
    :position="embaixo ? 'bottom' : 'right'"
    :class="['w-stack-drawer', { 'w-stack-drawer--bottom': position === 'bottom' }]"
    :header="topo?.label"
    @update:visible="atualizar"
  >
    <template v-if="$slots.header" #header>
      <slot name="header" :item="topo" />
    </template>

    <span v-if="handle && embaixo" class="w-stack-drawer__handle" aria-hidden="true" />

    <nav v-if="stack.length" class="w-stack-drawer__trail" :aria-label="trailLabel">
      <ol class="w-stack-drawer__trail-list">
        <li>
          <button type="button" class="w-stack-drawer__crumb" @click="emit('navigate', -1)">
            {{ rootLabel }}
          </button>
        </li>
        <li v-for="(item, i) in stack" :key="item.id">
          <i class="pi pi-angle-right w-stack-drawer__sep" aria-hidden="true" />
          <span
            v-if="i === stack.length - 1"
            class="w-stack-drawer__crumb w-stack-drawer__crumb--current"
            aria-current="page"
          >
            {{ item.label }}
          </span>
          <button v-else type="button" class="w-stack-drawer__crumb" @click="emit('navigate', i)">
            {{ item.label }}
          </button>
        </li>
      </ol>
    </nav>

    <div class="w-stack-drawer__body">
      <slot :item="topo" :index="stack.length - 1" />
    </div>

    <template v-if="$slots.footer" #footer>
      <slot name="footer" :item="topo" />
    </template>
  </Drawer>
</template>
