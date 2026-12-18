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
