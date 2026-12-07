# WResourceTimeline

**Linha do tempo por recurso**: uma fila por sala, professor ou quadra e os blocos do dia sobre a
régua de horas. Controlada: o app dá `events` e ouve `select`; nada é mutado aqui.

- `from`/`to` são o início e o fim da régua (ISO ou `Date`; sem fuso vale o local). A régua marca
  **horas cheias** e foi pensada para um dia.
- Blocos que se sobrepõem **no mesmo recurso** descem para outra faixa; a altura da fila cresce.
- Cada bloco é um botão com nome completo (`"Kids, Tatame 2, 12:00 às 14:00"`); Enter/Espaço emitem
  `select` com o evento. A área é uma região rolável focável (`label`).
- `state` é o do [`WCalendarGrid`](./w-calendar-grid): `done`, `missed`, `canceled`, `attention`,
  cada um com forma própria (ícone, hachura, risco, contorno).
- `now` desenha a linha do "agora" e abre a rolagem nela (sem `smooth` com
  `prefers-reduced-motion: reduce`). Fora da régua, não aparece.
- Sem recursos mostra `emptyLabel`. Slot `event` troca o conteúdo do bloco.
- Rola na horizontal abaixo de `--w-timeline-min`; o rótulo da fila fica colado à esquerda.

## API

<ApiTable name="WResourceTimeline" />

## Exemplo

```vue
<WResourceTimeline
  :resources="[{ id: 'a', label: 'Tatame 1' }, { id: 'b', label: 'Tatame 2' }]"
  :events="aulasDeHoje"
  from="2026-12-07T06:00:00"
  to="2026-12-07T22:00:00"
  :now="agora"
  @select="abrirAula"
/>
```
