# WSplitBar

**Barra dividida**: um todo repartido em trechos proporcionais — o placar da chamada
(presentes × faltas) e a gaveta do caixa (dinheiro × cartão).

- A largura de cada trecho é o `value` dele; trecho `<= 0` não ocupa espaço.
- `tone` por trecho. `hatched` desenha o trecho **hachurado**: a forma diz "faltou" sem depender da cor.
- `role="img"` com a soma descrita: `"Chamada de hoje: 18 presentes, 4 faltas"`. Tudo zerado vira
  "sem dados".
- A largura transiciona ao mudar; com `prefers-reduced-motion: reduce`, não.

## API

<ApiTable name="WSplitBar" />

## Exemplo

```vue
<WSplitBar
  label="Chamada de hoje"
  :segments="[
    { value: 18, tone: 'success', label: 'presentes' },
    { value: 4, tone: 'hatched', label: 'faltas' },
  ]"
/>
```
