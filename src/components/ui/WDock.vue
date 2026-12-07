<script setup lang="ts">
/**
 * Doca: a barra flutuante de baixo da casca. Reúne o atalho da paleta de comandos, o contexto
 * do momento (ex.: "18 presentes" da chamada aberta) e, no tablet em pé e no celular, o botão do
 * menu. Só avisa (`command`, `menu`); abrir a paleta e o menu é do app.
 */
withDefaults(
  defineProps<{
    /** Texto do botão de comando. */
    commandLabel?: string
    /** Atalho exibido ao lado do texto ("Ctrl K"). Sem ele, nada é exibido. */
    shortcut?: string
    /** Nome do botão de menu (visível só até 839 px). */
    menuLabel?: string
    /** Nome da barra para leitor de tela. */
    label?: string
  }>(),
  {
    commandLabel: 'Para onde você quer ir?',
    menuLabel: 'Abrir menu',
    label: 'Barra de comando',
  },
)

const emit = defineEmits<{
  /** Clique no botão de comando: o app abre a paleta. */
  command: []
  /** Clique no botão de menu (tablet em pé e celular). */
  menu: []
}>()
</script>

<template>
  <div class="w-dock" role="toolbar" :aria-label="label">
    <button type="button" class="w-dock__menu" :aria-label="menuLabel" @click="emit('menu')">
      <i class="pi pi-bars" aria-hidden="true" />
    </button>
    <button type="button" class="w-dock__command" @click="emit('command')">
      <span class="w-dock__icon" aria-hidden="true"><i class="pi pi-search" /></span>
      <span class="w-dock__text">{{ commandLabel }}</span>
      <kbd v-if="shortcut" class="w-dock__shortcut" aria-hidden="true">{{ shortcut }}</kbd>
    </button>
    <div v-if="$slots.context" class="w-dock__context" aria-live="polite">
      <slot name="context" />
    </div>
  </div>
</template>
