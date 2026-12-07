# WCountUp

Número que **conta até o valor** — o "128 alunos" do início que chega em vez de aparecer.
Dentro de um `WKpiCard`, use o slot `value`.

- O leitor de tela recebe o **valor final** de uma vez; a contagem em si é `aria-hidden`.
- Com `prefers-reduced-motion: reduce` (ou `duration` 0) pula direto para o final.
- `font-variant-numeric: tabular-nums`: os dígitos não balançam durante a contagem.
- Um novo `value` parte de onde o número está.

## API

<ApiTable name="WCountUp" />

## Exemplo

```vue
<WCountUp :value="128" />
<WCountUp :value="0.82" :format="(n) => `${Math.round(n * 100)}%`" />

<WKpiCard label="Alunos ativos" :value="128">
  <template #value><WCountUp :value="128" /></template>
</WKpiCard>
```

## useCountUp

O mesmo motor, sem o componente: [`useCountUp`](../composables/use-count-up).
