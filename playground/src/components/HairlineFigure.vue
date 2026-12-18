<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
// Kernel e figura são scripts clássicos (declaram `var HL` e chamam `hairline(figura)`): entram crus
// e rodam numa função, sem editar os arquivos e sem vazar nada para `window`.
import kernel from '../hairline/kernel.js?raw'
import figura from '../hairline/fichario.js?raw'

const stage = ref<HTMLElement>()
let handle: { destroy(): void } | undefined

onMounted(() => {
  let fig!: { name: string; range: number[]; mount(ctx: unknown, v: number): { destroy(): void } }
  const HL = new Function('hairline', `${kernel}\n${figura}\n;return HL`)((f: typeof fig) => (fig = f))
  HL.inject(document)
  const el = stage.value as HTMLElement
  el.setAttribute('data-hairline', fig.name)
  const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, el)
  const read = { set textContent(_: unknown) {} } // a leitura textual é da página de bancada, não daqui
  handle = fig.mount({ stage: el, svg, read }, fig.range[1])
})

onBeforeUnmount(() => handle?.destroy())
</script>

<template>
  <div ref="stage" class="hairline-figure" aria-hidden="true" />
</template>

<style scoped>
.hairline-figure {
  inline-size: 100%;
  --hairline-plate: var(--w-surface);
  --hairline-hi: var(--w-fg);
  --hairline-edge: var(--w-fg-muted);
  --hairline-mid: var(--w-border-strong);
  --hairline-lo: var(--w-border);
}
</style>
