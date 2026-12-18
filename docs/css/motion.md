# Movimento

A suíte quase não anima. Tela de uso diário (grade, filtro, troca de aba, tecla) fica parada de
propósito: o que se vê cem vezes por dia só ganharia atraso. O movimento entra onde o usuário
vê "de vez em quando" e onde ele ajuda a entender o que aconteceu. A regra que decide é a
frequência: ação de teclado e ação de rotina não animam; abrir um diálogo, receber um aviso ou
ver um registro recém-salvo, sim.

A camada mora em `src/assets/motion.css` e usa só `transform` e `opacity`. As poucas exceções
estão listadas em [Exceções declaradas](#excecoes-declaradas).

::: tip Opt-in
As regras sobre diálogo, gaveta, overlay, toast, botão e realces de "salvo" só valem com o perfil
visual novo (`<html data-w-look="fluent">`, ver [Visual](/guide/visual)) ou com
`<html data-w-motion="on">`, que liga só o movimento e mantém o visual clássico (raio, sombra,
zebrado, cabeçalho da tabela e altura dos campos não mudam). Sem nenhum dos dois, o PrimeVue
anima como sempre e as classes de realce ficam inertes.

```ts
// main.ts, antes da primeira pintura: só o movimento, sem o visual fluent
document.documentElement.dataset.wMotion = 'on'
```
:::

## O que anima, e por quê

### Overlays e retorno ao gesto (perfil fluent ou `data-w-motion`)

| Elemento | Classe | Efeito | Entrada | Saída | Propósito |
|---|---|---|---|---|---|
| Diálogo | `.p-dialog-enter-*` / `-leave-*` | sobe de baixo da tela (`--w-modal-rise`) até o centro, ease-out suave sem rebote (`--w-ease-sheet`); a opacidade (`--w-motion-slow`) chega antes do fim. Sai descendo `--w-space-6` e sumindo | `--w-motion-modal` | `--w-motion-fast` | o olho acompanha para onde o foco foi |
| Gaveta | `.p-drawer-*` (por lado) | desliza do lado de origem em ease-in-out; `full` usa escala | `--w-motion` | `--w-motion-fast` | continuidade espacial: sai por onde entrou |
| Select, DatePicker, Menu, TieredMenu, ContextMenu, Popover | `.p-anchored-overlay-*` | opacidade + escala a partir do gatilho (a origem `top`/`bottom` vem do PrimeVue, inline) | `--w-motion` | `--w-motion-fast` | evitar mudança brusca |
| Toast | `.p-toast-message-enter-*` | opacidade + sobe `--w-space-3` | `--w-motion` | a do PrimeVue | indicação de estado |
| Botão | `.p-button:active` | afunda até `--w-scale-press` | `--w-motion-fast` | imediata | retorno ao gesto |

### Indicação de estado (perfil fluent ou `data-w-motion`)

| Elemento | Classe | Efeito | Duração | Quando |
|---|---|---|---|---|
| Linha da grade recém-salva | `.w-row--flash` no `<tr>` | fundo parte de `--w-success-soft` e se desfaz | `--w-motion-slow` | o `WCrudView` aplica depois do save do diálogo |
| Cartão recém-salvo (modo cartão) | `.w-crud-card--flash` | o mesmo realce da linha | `--w-motion-slow` | idem, no modo cartão |
| Passo que virou o atual | `.w-progress-flow__step--arrived` | o marcador do `WProgressFlow` entra de `--w-scale-enter` e opacidade parcial | `--w-motion-slow` | quando `currentStep` muda; nunca na montagem |
| Conteúdo no lugar do esqueleto | `.w-kpi-card--arrived`, `.w-fade-in` | só opacidade (também em movimento reduzido) | `--w-motion` | troca esqueleto → dado |

`.w-row--flash` e `.w-fade-in` são classes disponíveis para o app: aplique ao `<tr>` recém-salvo
ou ao conteúdo que substitui um esqueleto num `v-if`. A animação roda uma vez.

### Fora do perfil (valem nos dois visuais)

| Elemento | Classe | Efeito | Por que não espera o fluent |
|---|---|---|---|
| Conteúdo que chegou | `.w-chegada` | fade + sobe `--w-arrival-shift`, ease-out | já existia assim; nunca atrasa o dado |
| Troca de ícone | `.w-glyph-swap-*` | opacidade + escala a partir de `--w-glyph-swap-scale` (0.9), ease-out, sem blur | troca de ícone num botão é retorno ao gesto |
| `WProgress` indeterminado | `.w-progress--indeterminate` | laço em curva `linear` | progresso contínuo; o laço não pode acelerar e frear |
| Pulso do raio do `WMapSelect` | `.w-map-select__radius--pulse` | só opacidade, laço `linear` | o Leaflet reprojeta `transform` no zoom |
| Indicador de coluna do kanban | `w-kanban-indicator` | entra de `scaleX(0.7)`, ease-out | mostra onde o card vai cair |
| Hover que desloca (kanban, linha do tempo, card de pergunta) | `:hover` | sobe 1–2px | só com `(hover: hover) and (pointer: fine)`; no toque o hover gruda |

`.w-chegada` e `.w-fade-in` são diferentes de propósito: `.w-chegada` sobe um pouco e vale em
qualquer visual; `.w-fade-in` é só opacidade, para o perfil fluent, e continua em movimento
reduzido.

## O que fica parado, e por quê

| Onde | Por quê |
|---|---|
| Troca de aba (`WTabViewport`) | ação de rotina, vista o dia todo. O painel tem a animação pronta, mas a duração padrão é `0s`; o app que a quiser declara `--tab-enter-duration: 380ms` |
| Paleta de comandos (`Ctrl+K`) | aberta pelo teclado: abre na hora |
| Lista do AutoComplete (`.p-autocomplete-overlay`) | abre e se refaz a cada tecla; com transição, a lista velha ainda sai enquanto a nova entra |
| Célula salva na edição por célula | grava no Enter; ação de teclado não anima |
| `WStepFlow` | o passo muda pelo clique de quem já está olhando para ele |
| Primeira carga do `WKpiGrid` | o painel recarrega várias vezes por dia; escalonar os cards só atrasaria o número. Fica o fade do esqueleto |
| Barra de progresso da célula (`.w-cell-progress__fill`) | a largura animada recalcula layout a cada quadro; a barra aparece no tamanho certo |
| Linha da grade, filtro, ordenação | uso contínuo |

## Curvas e durações

Tokens em `tokens.css`, bloco "Movimento". Cada um aceita o nome curto do app (`--motion-fast`,
`--ease-out`...) como fonte.

| Token | Padrão | Uso |
|---|---|---|
| `--w-motion-fast` | 140ms | saída, retorno de clique, troca de ícone |
| `--w-motion` | 220ms | entrada de overlay |
| `--w-motion-slow` | 380ms | realces de "salvo" e de passo |
| `--w-motion-modal` | 700ms | trajeto do modal (ver [Desvio declarado](#desvio-declarado)) |
| `--w-motion-loop` | 1.2s | ciclo do `WProgress` indeterminado |
| `--w-motion-pulse` | 2s | ciclo do pulso do `WMapSelect` |
| `--w-ease` | `ease` | hover e cor |
| `--w-ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | entradas |
| `--w-ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | mover na tela (gaveta) |
| `--w-ease-sheet` | `cubic-bezier(0.5, 1, 0.89, 1)` | modal subindo |
| `--w-ease-spring` | `cubic-bezier(0.16, 1, 0.3, 1)` | legado: apesar do nome, é um ease-out sem rebote. O nome fica para não quebrar app que o sobrescreve |
| `--w-scale-enter` | 0.97 | escala de partida de overlay, `WStackDialog` e passo que chegou |
| `--w-scale-press` | 0.98 | botão pressionado |
| `--w-tab-enter-duration` | `0s` | entrada do painel da aba; `380ms` devolve |
| `--w-tab-enter-ease` | `var(--w-ease-out)` | curva da entrada da aba |
| `--w-tab-enter-shift` | 0.625rem | quanto o painel sobe ao entrar |
| `--w-tab-enter-scale` | 0.995 | escala de onde o painel parte |
| `--w-glyph-swap-scale` | 0.9 | escala de partida da troca de ícone |

Regras que valem para todos: entrada em ease-out, movimento na tela em ease-in-out, hover e cor
em `ease`, laço contínuo em `linear`, nunca ease-in. Saída mais rápida que a entrada. Nada nasce
de escala zero. Overlay usa transição (não keyframe), então abrir e fechar rápido reverte do
ponto onde está.

## Desvio declarado

O modal do perfil fluent leva 700ms (`--w-motion-modal`), acima do teto de 300ms para interface.
É deliberado: ele sobe de baixo da tela e o trajeto precisa ser visto para o olho acompanhar. A
opacidade chega em `--w-motion-slow`, então o conteúdo já está legível antes do fim do trajeto.

## Exceções declaradas

Animam algo além de `transform` e `opacity`:

| Onde | Propriedade | Por quê |
|---|---|---|
| `WOccupancyRing` (`.w-occupancy-ring__arc`) | `stroke-dasharray` | o arco do anel é o próprio dado; desliga em movimento reduzido |
| `WSplitBar` (`.w-split-bar__segment`) | `flex` | os segmentos dividem a barra pela proporção |
| `WDock` compacto | `grid-template-columns` | o comando abre a largura do dock; `visibility` troca seco, só o atraso conta |

## Como desligar ou ajustar

- **Movimento reduzido.** Com `prefers-reduced-motion: reduce` saem o deslocamento e a escala; o
  overlay só esmaece (opacidade ajuda a entender, escala não). Botão, realces de "salvo", passo
  que chegou e laços não animam.
- **Tudo zerado.** No app: `:root { --motion-fast: 0s; --motion: 0s; --motion-slow: 0s; }`
  (ou `--w-motion-*` direto).
- **Outra curva ou escala.** Sobrescreva `--w-ease-out`, `--w-scale-enter`, `--w-scale-press`
  (ou os nomes curtos `--ease-out`, `--scale-enter`, `--scale-press`).
- **Entrada da aba de volta.** `:root { --tab-enter-duration: 380ms; }`.
- **Não importar.** Quem monta o CSS por conta própria simplesmente omite `motion.css`.

## Limites conhecidos

- A troca esqueleto → conteúdo do `WCrudView` ainda não faz fade (o `WKpiCard` faz); use
  `.w-fade-in` no conteúdo que entra.
- A saída do Toast mantém a animação do PrimeVue, que recolhe a altura para os vizinhos subirem
  sem pulo.
