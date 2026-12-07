# WFrequencyDots

**Pontos de frequência**: uma ficha por ocorrência (aula, plantão). O estado vai pela forma, além
da cor.

| Valor | Forma |
|---|---|
| `'present'` | ponto cheio |
| `'missed'` | hachurado, com contorno de perigo |
| `'canceled'` | contorno tracejado |
| `null` | vazio: ainda não aconteceu |

- `role="img"` com `"6 de 8 aulas"`. Conta presenças sobre o que **valeu** (presente + faltou);
  cancelada e futura ficam de fora. `unit` troca "aulas"; `label` vira o prefixo.
- `columns` põe os pontos numa grade (um mês em 7 colunas); sem ele, uma fila que quebra de linha.
- Sem animação.

## API

<ApiTable name="WFrequencyDots" />

## Exemplo

```vue
<WFrequencyDots
  label="Frequência de maio"
  :values="['present', 'present', 'missed', 'canceled', 'present', null]"
/>
```
