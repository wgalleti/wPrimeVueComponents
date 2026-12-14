# Movimento

A suíte quase não anima. Tela de uso diário (grade, filtro, troca de aba, tecla) fica parada de
propósito: o que se vê cem vezes por dia só ganharia atraso. O movimento entra onde o usuário
vê "de vez em quando" e onde ele ajuda a entender o que aconteceu. Tudo mora em
`src/assets/motion.css` e usa só `transform` e `opacity`.

::: tip Opt-in
As regras sobre diálogo, gaveta, overlay, toast e botão só valem com o perfil visual novo
(`<html data-w-look="fluent">`, ver [Visual](/guide/visual)). Sem ele, o PrimeVue anima como sempre.
O realce de linha salva (`.w-row--flash`) também só anima no perfil fluent.
:::

## O que anima, e por quê

| Elemento | Classe do PrimeVue | Efeito | Entrada | Saída | Propósito |
|---|---|---|---|---|---|
| Diálogo | `.p-dialog-enter-*` / `-leave-*` | sobe de baixo da tela (`--w-modal-rise`) até o centro com ease-out suave sem rebote (`--w-ease-sheet`); a opacidade (`--w-motion-slow`) chega antes do fim. Sai descendo `--w-space-6` e sumindo | `--w-motion-modal` | `--w-motion-fast` | o olho acompanha para onde o foco foi |
| Gaveta | `.p-drawer-*` (por lado) | desliza do lado de origem; `full` usa escala | `--w-motion` | `--w-motion-fast` | continuidade espacial: sai por onde entrou |
| Select, AutoComplete, DatePicker, Menu, TieredMenu, ContextMenu, Popover | `.p-anchored-overlay-*` | opacidade + escala a partir do gatilho (origem `top`/`bottom` vem do PrimeVue, inline) | `--w-motion` | `--w-motion-fast` | evitar mudança brusca |
| Toast | `.p-toast-message-enter-*` | opacidade + sobe `--w-space-3` | `--w-motion` | a do PrimeVue | indicação de estado |
| Conteúdo no lugar do esqueleto (`.w-kpi-card--arrived`, classe solta `.w-fade-in`) | — | só opacidade (também em movimento reduzido) | `--w-motion` | — | evitar mudança brusca |
| Botão (`.p-button:active`) | — | afunda até `--w-scale-press` | `--w-motion-fast` | imediata | retorno ao gesto |
| Linha da grade (`.w-row--flash`) | — | realce `--w-success-soft` que se desfaz | `--w-motion-slow` | — | indicação de estado da própria linha |

Regras que valem para todos: saída mais rápida que a entrada; transição (não keyframe), então
abrir e fechar rápido reverte do ponto onde está; nada nasce de escala zero.

`.w-row--flash` é uma classe disponível: um componente (ou o app) a aplica ao `<tr>` da linha
recém-salva ou criada. A animação roda uma vez.

## Curvas e durações

Tokens em `tokens.css`, bloco "Movimento":

| Token | Padrão | Uso |
|---|---|---|
| `--w-motion-fast` | 140ms | saída, retorno de clique |
| `--w-motion` | 220ms | entrada de overlay |
| `--w-motion-slow` | 380ms | realce de linha |
| `--w-ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | entradas |
| `--w-ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | mover na tela (gaveta) |
| `--w-scale-enter` | 0.97 | escala de partida dos overlays |
| `--w-scale-press` | 0.98 | botão pressionado |

## Como desligar ou ajustar

- **Movimento reduzido.** Com `prefers-reduced-motion: reduce` saem o deslocamento e a escala; o
  overlay só esmaece (opacidade ajuda a entender, escala não). Botão e realce de linha não animam.
- **Tudo zerado.** No app: `:root { --motion-fast: 0s; --motion: 0s; --motion-slow: 0s; }`
  (ou `--w-motion-*` direto).
- **Outra curva ou escala.** Sobrescreva `--w-ease-out`, `--w-scale-enter`, `--w-scale-press`
  (ou os nomes curtos `--ease-out`, `--scale-enter`, `--scale-press`).
- **Não importar.** Quem monta o CSS por conta própria simplesmente omite `motion.css`.

## Limites conhecidos

- A troca esqueleto → conteúdo do `WCrudView` ainda não faz fade (o `WKpiCard` faz); use `.w-fade-in` no conteúdo que entra.
- A saída do Toast mantém a animação do PrimeVue, que recolhe a altura para os vizinhos subirem
  sem pulo.
