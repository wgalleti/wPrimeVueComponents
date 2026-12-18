# WEmptyState

Estado vazio generico com icone, titulo, descricao e CTA opcional.

## API

<ApiTable name="WEmptyState" />

## Exemplo

```vue
<WEmptyState
  icon="pi pi-users"
  title="Nenhum aluno cadastrado"
  description="Comece criando o primeiro aluno da academia."
  action-label="Novo aluno"
  action-icon="pi pi-plus"
  @action="abrirFluxo"
/>
```

## Ilustração

O slot `illustration` substitui o ícone pela arte do produto. Uma figura viva (Hairline, ou
qualquer SVG ou imagem) entra por ele; a suíte não traz figura nem dependência, só o espaço
(`--w-empty-illustration`, e `--w-empty-illustration-compact` com `compact`).

A figura é decorativa, porque título e descrição já dizem o que a tela diz: marque-a com
`aria-hidden="true"` e sem `role` nem `aria-label`. Ela também deve respeitar movimento reduzido
(com `prefers-reduced-motion`, sem deslocamento).

```vue
<WEmptyState title="Nenhuma ficha arquivada" action-label="Nova ficha" action-icon="pi pi-plus">
  <template #illustration>
    <FigurinhaViva aria-hidden="true" />
  </template>
</WEmptyState>
```
