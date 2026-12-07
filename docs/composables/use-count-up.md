# useCountUp

Valor numérico que conta até o alvo. É o motor do [`WCountUp`](../components/w-count-up).

```ts
import { ref } from 'vue'
import { useCountUp } from '@wgalleti/primevue-components'

const total = ref(128)
const exibido = useCountUp(total, { duration: 800 })
// exibido.value vai de 0 a 128; ao mudar `total`, parte de onde está
```

| Opção | Padrão | O que faz |
|---|---|---|
| `duration` | `800` | duração em ms; `0` pula para o final |
| `from` | `0` | ponto de partida da primeira contagem |

`target` aceita número, `ref` ou getter. O retorno é um `Ref` só leitura. Com
`prefers-reduced-motion: reduce` ou sem `window` (SSR) o valor já nasce no final. O quadro de
animação é cancelado quando o escopo que criou o composable morre.
