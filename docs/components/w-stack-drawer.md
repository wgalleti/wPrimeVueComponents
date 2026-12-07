# WStackDrawer

**Gaveta de pilha**: a ficha aberta sobre a ficha (aluno → responsável → cobrança). Mostra o item
do topo e uma trilha para voltar a qualquer nível. Construída sobre o `Drawer` do PrimeVue: foco
preso, Esc fecha, máscara. Até 839 px sobe de baixo, como folha.

- **`position`**: `"right"` (padrão) ou `"bottom"`. `bottom` é folha que sobe de baixo em qualquer
  largura, com até 90dvh e cantos superiores arredondados pelo raio do tema. `handle` põe uma alça
  visual no topo (decoração, não arrasta). A trilha e o `navigate` são os mesmos.

- **A pilha é do app.** A trilha só emite `navigate(index)`; o app corta `stack` até aquele nível.
  `index` 0 é o primeiro item e `-1` é a raiz (`rootLabel`).
- O último degrau da trilha é a página atual (`aria-current="page"`); a trilha é um `nav` com nome
  (`trailLabel`).
- `close` sai junto de `update:visible` quando o usuário fecha (Esc, máscara, botão).
- Slots: `default` (conteúdo do item do topo, recebe `item` e `index`), `header` (substitui o
  título, que por padrão é o `label` do topo) e `footer`.

## API

<ApiTable name="WStackDrawer" />

## Exemplo

```vue
<script setup lang="ts">
const aberta = ref(false)
const pilha = ref([{ id: 1, label: 'Marina Souza' }])
const abrirCobranca = (id: number, label: string) => pilha.value.push({ id, label })
const voltar = (i: number) => {
  pilha.value = pilha.value.slice(0, i + 1) // -1 esvazia
  if (!pilha.value.length) aberta.value = false
}
</script>

<WStackDrawer v-model:visible="aberta" :stack="pilha" root-label="Alunos" @navigate="voltar">
  <template #default="{ item }">
    <FichaDe :id="item.id" @abrir="abrirCobranca" />
  </template>
</WStackDrawer>
```
