# WDock

A **doca**: a barra flutuante de baixo da casca. Junta o atalho da paleta de comandos, o contexto
do momento (a chamada aberta, o caixa aberto) e, no tablet em pé e no celular, o botão do menu.

- Só avisa: `command` e `menu`. Abrir a [paleta](./w-command-palette) e o menu é do app.
- `role="toolbar"` com nome (`label`); o slot `context` fica numa região `aria-live="polite"`, então
  "18 presentes" é anunciado ao mudar. Sem o slot a região nem existe.
- Alvos de 48 px. O botão de menu aparece só **até 839 px**; o atalho (`shortcut`) some junto.
- Entra de baixo ao montar; com `prefers-reduced-motion: reduce` aparece sem movimento.
- **Busca compacta** (`compact-search`): o comando vira só o ícone, à direita, com `aria-label` e o
  atalho no `title`. Abre para o rótulo completo ao clicar ou focar e recolhe ao sair (blur ou
  ponteiro fora); a transição é de ~220 ms e, com `prefers-reduced-motion: reduce`, troca sem
  animar. As ações da tela (slot `context`) ficam sempre visíveis; só a busca encolhe.
- Cores: o ícone usa `--w-highlight` (o destaque do app) e o botão de menu `--w-shell`.

## API

<ApiTable name="WDock" />

## Exemplo

```vue
<WDock shortcut="Ctrl K" @command="paleta = true" @menu="menu = true">
  <template #context><b>18</b> presentes</template>
</WDock>
<WCommandPalette v-model:visible="paleta" :items="itens" />
```

Busca recolhida, com as ações da tela ao lado:

```vue
<WDock compact-search shortcut="Ctrl K" @command="paleta = true">
  <template #context><Button label="Nova cobrança" size="small" /></template>
</WDock>
```
