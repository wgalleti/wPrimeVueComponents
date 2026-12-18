# Tarefas

## Onda 0 — decidir (sessão dona)
- [x] D2 e D3 respondidas (aba e paleta param; minor)
- [x] Pasta da feature aberta; tabela dos 66 em `notes.md`
- [x] Perguntas abertas do `context.md` respondidas

## Onda 1 — tokens e régua (serial, um escritor)
- [x] Tokens que faltam em `src/assets/tokens.css`: `--w-tab-enter-duration` (0s), `--w-tab-enter-ease`, deslocamento e escala da aba, escala do glyph-swap; `--w-motion-stagger` se o escalonamento do KPI entrar
- [x] `scripts/check-style.mjs` passa a ver `transition` em várias linhas
- [x] `yarn style:check` reprova `crud.css:991-992` e `ui.css:3123-3124` (confirma o validador)

## Onda 2 — acertar o que já mexe (paralelo, um subagente por conjunto)
- [x] ui: `ui.css:3123-3124`, `:3392` em token; curva de entrada `:2586`; laço linear `:2809`; portão de hover `:3504`; paleta sem transição (D3) — `ui.css`, `WCommandPalette.vue`
- [x] viz: portão de hover `viz.css:734`, `:1464`; curva `:779`
- [x] tabs + base: aba lê os tokens, padrão 0s (D2); glyph-swap sem blur — `tabs.css`, `base.css`, `docs/components/w-tab-nav.md`
- [x] crud + form: `crud.css:991-992` em token; sai `crud.css:338`; `FLASH_MS` 380; regra de `WImageCropper.vue:362` vai para `form.css`
- [x] Checks: `style:check`, `type-check`, `test`, `meta:check`, `docs:check`, `lint`
- [x] Conferência no playground: aba (estilo computado), paleta e kanban, com prints em `prints/`. **Abertos:** movimento reduzido (este navegador não emula), dock compacto (o playground não usa o modo compacto) e D8 (o playground não tem `WStackDialog`)

## Onda 3 — movimento novo no fluent (serial em `motion.css`)
- [x] Flash no cartão recém-salvo — `motion.css`, `WCrudView.vue`. A célula salva NÃO anima: a edição por célula grava no Enter, e ação de teclado não anima
- [x] Passo que virou o atual em `WProgressFlow` (estado que vem do servidor). `WStepFlow` fica parado: o passo muda pelo clique de quem já está olhando
- [x] Escalonar o `WKpiGrid`: descartado. `chegou` (`WKpiCard.vue:83-86`) dispara sempre que o esqueleto sai, ou seja, em toda carga do painel, que se abre várias vezes por dia; fica só o fade que já existe
- [ ] Pendência herdada: overlay ancorado que abre para cima — conferido só para baixo (ver `validation.md`)

## Onda 4 — figura viva no estado vazio
- [x] Exemplo no playground: `WEmptyState` com o Fichário no slot `illustration` (kernel e figura copiados sem edição, host `HairlineFigure.vue`); `docs/components/w-empty-state.md` ganhou a seção Ilustração

## Onda 5 — documentar e fechar
- [x] Reescrever `docs/css/motion.md`: o que anima, tokens novos, exceções (D6), desvio (D1), o que fica parado e por quê
- [x] Cabeçalho de `src/assets/motion.css`; `validation.md`
- [ ] `build` e `docs:build`; commits locais, sem push
