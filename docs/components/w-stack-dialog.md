# WStackDialog

**Modal centrado de tamanho fixo com trilha**: a ficha aberta sobre a ficha, irmão do
[`WStackDrawer`](/components/w-stack-drawer). Construído sobre o `WDialog` (e, portanto, o `Dialog` do
PrimeVue): foco preso, máscara, e dentro de uma aba pendura no pane dela.

- **Tamanho fixo.** A janela não muda entre conteúdos. Largura: tela inteira abaixo de 840 px;
  `min(44rem, 92vw)` de 840 a 1279; `56rem` de 1280 a 1599; `64rem` a partir de 1600. Altura
  `min(46rem, 88dvh)`. Os valores são os tokens `--w-stack-dialog-*`.
- **Grid.** Cabeçalho (slot `header`; com mais de um nível ganha "← Voltar para _nível anterior_"),
  slot `tabs` parado, corpo (slot padrão) que é o **único que rola**, e rodapé (`footer`) parado com
  borda superior. Abaixo de 840 px o rodapé fica preso à base da tela.
- **A pilha é do app.** O componente só emite `navigate(index)` (`index` é o nível pedido, 0 = primeiro
  item); o app corta `stack`. Troca de nível não anima.
- **Esc e voltar desfazem um nível** (`navigate(index - 1)`). Com um nível só, Esc fecha. O X fecha tudo:
  `update:visible(false)` e `close`.
- Entrada e saída usam os tokens de motion e respeitam `prefers-reduced-motion`.
- Slots: `default` e `footer` recebem `item` (e `index` no `default`); `header` (substitui o título,
  por padrão o `label` do topo); `tabs`.

## API

<ApiTable name="WStackDialog" />

## Exemplo

```vue
<script setup lang="ts">
const aberta = ref(false)
const pilha = ref([{ id: 1, label: 'Marina Souza' }])
const voltar = (i: number) => (pilha.value = pilha.value.slice(0, i + 1))
</script>

<WStackDialog v-model:visible="aberta" :stack="pilha" @navigate="voltar">
  <template #tabs><WTabBar v-model="aba" :tabs="abas" /></template>
  <FichaDe :id="pilha.at(-1)!.id" @abrir="(id, label) => pilha.push({ id, label })" />
  <template #footer><Button label="Salvar" /></template>
</WStackDialog>
```
