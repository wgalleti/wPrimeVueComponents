<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import WDialog from './WDialog.vue'
import type { StackDrawerItem } from '@/types/viz'

/**
 * Modal centrado de tamanho fixo com trilha: a ficha aberta sobre a ficha, irmão do
 * `WStackDrawer` sobre o `Dialog` do PrimeVue (via `WDialog`, então pendura na aba). A janela não
 * muda de tamanho entre conteúdos: largura por faixa (tela inteira abaixo de 840 px) e altura fixa.
 *
 * Grid: cabeçalho (slot `header`; com mais de um nível ganha "← Voltar para <nível anterior>"),
 * `tabs` parado, corpo (slot padrão, o único que rola) e `footer` parado. Esc e o botão voltar
 * desfazem um nível (`navigate(index - 1)`); com um nível só, Esc fecha. O X sempre fecha tudo.
 *
 * A pilha é do app: o componente só emite `navigate(index)` (`index` = nível pedido, 0 = primeiro
 * item) e o app corta `stack`. Troca de nível não anima.
 */
const props = withDefaults(
  defineProps<{
    stack: StackDrawerItem[]
    /** Texto antes do nome do nível anterior no botão de voltar. */
    backLabel?: string
    /** Nome acessível do botão de fechar. */
    closeLabel?: string
  }>(),
  { backLabel: 'Voltar para', closeLabel: 'Fechar' },
)

const visible = defineModel<boolean>('visible', { default: false })

const emit = defineEmits<{
  /** Voltar um nível (botão ou Esc): `index` é o nível pedido. */
  navigate: [index: number]
  /** O modal fechou por inteiro (X ou Esc no primeiro nível). */
  close: []
}>()

const topo = computed(() => props.stack[props.stack.length - 1])
const anterior = computed(() => (props.stack.length > 1 ? props.stack[props.stack.length - 2] : null))

function fechar() {
  visible.value = false
  emit('close')
}

function voltar() {
  if (anterior.value) emit('navigate', props.stack.length - 2)
  else fechar()
}

function aoTeclar(e: KeyboardEvent) {
  // defaultPrevented: um select/popover aberto dentro da ficha consome o Esc primeiro.
  if (e.key !== 'Escape' || e.defaultPrevented) return
  e.preventDefault()
  voltar()
}

// O Dialog fecha no Esc por conta própria; desligado lá, o Esc é nosso e desfaz um nível.
watch(
  visible,
  (aberto) => {
    if (aberto) document.addEventListener('keydown', aoTeclar)
    else document.removeEventListener('keydown', aoTeclar)
  },
  { immediate: true },
)
onBeforeUnmount(() => document.removeEventListener('keydown', aoTeclar))
</script>

<template>
  <WDialog
    :visible="visible"
    modal
    :show-header="false"
    :close-on-escape="false"
    :draggable="false"
    :breakpoints="{}"
    :aria-label="topo?.label"
    class="w-stack-dialog"
    @update:visible="(v: boolean) => (v ? (visible = true) : fechar())"
  >
    <div class="w-stack-dialog__grid">
      <header class="w-stack-dialog__header">
        <button v-if="anterior" type="button" class="w-stack-dialog__back" @click="voltar">
          <i class="pi pi-arrow-left" aria-hidden="true" />
          {{ backLabel }} {{ anterior.label }}
        </button>
        <div class="w-stack-dialog__heading">
          <div class="w-stack-dialog__title">
            <slot name="header" :item="topo">{{ topo?.label }}</slot>
          </div>
          <button type="button" class="w-stack-dialog__close" :aria-label="closeLabel" @click="fechar">
            <i class="pi pi-times" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div v-if="$slots.tabs" class="w-stack-dialog__tabs">
        <slot name="tabs" :item="topo" />
      </div>

      <div class="w-stack-dialog__body">
        <slot :item="topo" :index="stack.length - 1" />
      </div>

      <footer v-if="$slots.footer" class="w-stack-dialog__footer">
        <slot name="footer" :item="topo" />
      </footer>
    </div>
  </WDialog>
</template>
