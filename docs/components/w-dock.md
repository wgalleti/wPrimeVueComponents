# WDock

A **doca**: a barra flutuante de baixo da casca. Junta o atalho da paleta de comandos, o contexto
do momento (a chamada aberta, o caixa aberto) e, no tablet em pé e no celular, o botão do menu.

- Só avisa: `command` e `menu`. Abrir a [paleta](./w-command-palette) e o menu é do app.
- `role="toolbar"` com nome (`label`); o slot `context` fica numa região `aria-live="polite"`, então
  "18 presentes" é anunciado ao mudar. Sem o slot a região nem existe.
- Alvos de 48 px. O botão de menu aparece só **até 839 px**; o atalho (`shortcut`) some junto.
- Entra de baixo ao montar; com `prefers-reduced-motion: reduce` aparece sem movimento.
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
