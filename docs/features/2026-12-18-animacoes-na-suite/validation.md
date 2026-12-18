# Validação

## Onda 0 (2026-12-18)
- Plano feito com leitura do código; conferidos: aba anima a cada troca (`tabs.css:~380`), paleta animada (`WCommandPalette.vue:188`), literal `0.15s` em `crud.css:991-992`, 71 `:hover` sem portão, `FLASH_MS = 400` (`WCrudView.vue:854`), slot `illustration` no `WEmptyState`.
- Nada de código mudou nesta onda.

## Ondas 1 e 2 (2026-12-18)
- `yarn style:check` com o validador novo reprovou `crud.css:991-992` antes da onda 2 e passou depois; `ui.css:3125` (`visibility 0s`) ficou como exceção declarada no fim da linha.
- `type-check`, `test` (93 arquivos, 1259 testes), `meta:check`, `docs:check` (aviso antigo: 8 componentes sem teste) e `lint` (0 erros, 25 avisos antigos): todos passam.
- Playground, por estilo computado no navegador (clássico e fluent): painel da aba com `animation-duration: 0s` e opacidade 1; com `--tab-enter-duration: 380ms` no app volta a `0.38s`. Troca de ícone parte de 0.9, sem `filter`. Pulso do mapa linear. Cartão do CRUD em `--w-motion-fast`. Véu do cropper com transição de opacidade vinda de `form.css`.
- Hover do kanban com ponteiro fino sobe 1px (`matrix(..., -1)`); a regra só vive dentro de `(hover: hover) and (pointer: fine)`.
- Paleta Ctrl+K abre sem entrada animada, no claro/clássico e no escuro/fluent: `prints/onda2-paleta-*.jpg`, `prints/onda2-kanban-hover.png`.
- D8 (`WStackDialog` × `WDialog`): o playground não tem `WStackDialog`; a escala virou o token `--w-scale-enter` (mesmo valor, 0.97) e a curva ficou como estava. Sem print.
- Não conferido: movimento reduzido no navegador (os blocos `prefers-reduced-motion` não mudaram) e o dock aberto.

## Onda 3 (2026-12-18)
- `check-style`, `type-check` e vitest de `WCrudView.test.ts` + `WProgressFlow.test.ts` (97 testes) passam. Testes novos: cartão com `.w-crud-card--flash` depois do save e sem ela depois do tempo; passo `--arrived` ausente na montagem, presente após trocar `currentStep`, ausente depois do tempo.
- Estilo computado no navegador: no fluent, `.w-crud-card--flash` roda `w-row-flash` em 0.38s e o marcador do passo roda `w-progress-arrive` em 0.38s ease-out partindo de `scale(0.97)`; no clássico, nenhum dos dois anima.
- Overlay ancorado: o PrimeVue grava `transform-origin: center top` inline ao abrir para baixo, e `motion.css` não declara origem, então a origem segue a que o PrimeVue grava. A abertura para cima não foi reproduzida no playground (a lista de 2 itens sempre cabe embaixo, mesmo com 340px de altura).

## Onda 4 (2026-12-18)
- `kernel.js` copiado byte a byte (`cmp` ok), `fichario.js` sem edição, LICENSE MIT junto. Nada em `src/`, nenhuma dependência nova no `package.json` da suíte.
- `check-style`, `type-check`, `lint` (0 erros), `docs:check` e `yarn --cwd playground build` (o `?raw` resolve) passam.
- Navegador: a seção "Estado vazio com figura viva" renderiza sem erro no console; com o ponteiro sobre o fichário a gaveta desliza para fora, no claro e no escuro, com as linhas nas cores da suíte (`--w-fg`, `--w-fg-muted`, `--w-border-strong`, `--w-border`). Prints: `prints/onda4-fichario-*.png`.
- Texto ajustado na sessão dona: a descrição pedia para "subir o ponteiro", o que não vale no toque; virou "As fichas que você criar ficam guardadas aqui, por gaveta."
- Não conferido: movimento reduzido no navegador (o kernel lê `prefers-reduced-motion` e pousa as molas na hora) e toque real (sem ponteiro, a figura fica no repouso).

## Onda 5 e fechamento (2026-12-18)
- `docs/css/motion.md` reescrito: o que anima (overlay, indicação de estado, fora do perfil), o que fica parado e por quê, tokens novos, desvio do modal de 700ms (D1), nota do `--w-ease-spring` (D4) e exceções `stroke-dasharray`, `flex` e `grid-template-columns` (D6). Cabeçalho do `motion.css` aponta para a doc.
- Portões finais, suíte inteira: `style:check`, `type-check`, `test` (93 arquivos, 1262 testes), `meta:check`, `docs:check`, `lint` (0 erros), `build`, `docs:build` (sem link morto) e `yarn --cwd playground build`: todos passam. Nenhum build gerou arquivo versionado.
- Fica para o release: versão 2.14.0 (minor: aba e paleta param por padrão, D2/D3). `yarn release` e push não rodaram; o push dispara a publicação da doc.

## Conferências de fechamento (2026-12-18)
- Flash do cartão num salvamento real (`/advanced-crud`, modo cartão, perfil fluent, editando o Produto 001 no mock): o `MutationObserver` registrou `.w-crud-card--flash` com `w-row-flash` em 0.38s, e o fundo partiu de `--w-success-soft` até a superfície. Print: `prints/onda3-cartao-salvo-fluent.jpg`.
- Em aberto: movimento reduzido (este navegador não emula `prefers-reduced-motion`), dock compacto (o playground não usa o modo compacto), D8 e overlay abrindo para cima.
- Docs fora da frente atualizadas: a tabela de tokens em `docs/css/classes.md` e as pendências em `docs/features/2026-12-14-visual-fluente/tasks.md`.
