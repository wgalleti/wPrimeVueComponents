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
