<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * Doca: a barra flutuante de baixo da casca. Reúne o atalho da paleta de comandos, o contexto
 * do momento (ex.: "18 presentes" da chamada aberta) e, no tablet em pé e no celular, o botão do
 * menu. Só avisa (`command`, `menu`); abrir a paleta e o menu é do app.
 *
 * `compactSearch`: o comando encolhe para só o ícone, à direita; expande ao clicar ou focar e
 * recolhe ao sair. As ações da tela (slot `context`) continuam sempre visíveis.
 */
const props = withDefaults(
  defineProps<{
    /** Texto do botão de comando. */
    commandLabel?: string
    /** Atalho exibido ao lado do texto ("Ctrl K"). Sem ele, nada é exibido. */
    shortcut?: string
    /** Nome do botão de menu (visível só até 839 px). */
    menuLabel?: string
    /** Nome da barra para leitor de tela. */
    label?: string
    /** Comando recolhido à direita (só o ícone); abre ao clicar ou focar. Padrão: desligado. */
    compactSearch?: boolean
  }>(),
  {
    commandLabel: 'Para onde você quer ir?',
    menuLabel: 'Abrir menu',
    label: 'Barra de comando',
    compactSearch: false,
  },
)

const emit = defineEmits<{
  /** Clique no botão de comando: o app abre a paleta. */
  command: []
  /** Clique no botão de menu (tablet em pé e celular). */
  menu: []
}>()

const aberta = ref(false)
const expandida = computed(() => !props.compactSearch || aberta.value)
// Recolhido, o texto some da tela: o nome e o atalho vão para aria-label e title.
const nomeCompacto = computed(() =>
  props.shortcut ? `${props.commandLabel} (${props.shortcut})` : props.commandLabel,
)

// O ponteiro saindo recolhe, salvo com o foco no botão (aí recolhe no blur). Cobre o Safari, que não foca no clique.
function ponteiroSaiu(e: PointerEvent) {
  if (document.activeElement !== e.currentTarget) aberta.value = false
}
</script>

<template>
  <div :class="['w-dock', { 'w-dock--compact': compactSearch }]" role="toolbar" :aria-label="label">
    <button type="button" class="w-dock__menu" :aria-label="menuLabel" @click="emit('menu')">
      <i class="pi pi-bars" aria-hidden="true" />
    </button>
    <button
      type="button"
      :class="[
        'w-dock__command',
        { 'w-dock__command--compact': compactSearch, 'is-open': compactSearch && expandida },
      ]"
      :aria-label="compactSearch ? nomeCompacto : undefined"
      :title="compactSearch ? nomeCompacto : undefined"
      @click="((aberta = true), emit('command'))"
      @focus="aberta = true"
      @blur="aberta = false"
      @pointerleave="ponteiroSaiu"
    >
      <span class="w-dock__icon" aria-hidden="true"><i class="pi pi-search" /></span>
      <span class="w-dock__reveal" :aria-hidden="compactSearch ? 'true' : undefined">
        <span class="w-dock__reveal-inner">
          <span class="w-dock__text">{{ commandLabel }}</span>
          <kbd v-if="shortcut" class="w-dock__shortcut" aria-hidden="true">{{ shortcut }}</kbd>
        </span>
      </span>
    </button>
    <div v-if="$slots.context" class="w-dock__context" aria-live="polite">
      <slot name="context" />
    </div>
  </div>
</template>
