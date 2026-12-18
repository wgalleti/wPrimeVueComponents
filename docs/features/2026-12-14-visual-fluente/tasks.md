# Tarefas

## Onda A (paralela)
- [x] 1 — preset `./preset` (`WPreset`, peer opcional `@primeuix/themes`) + perfil `data-w-look="fluent"` — `1c3b6ce`
- [x] 2 — `motion.css` opt-in no perfil fluent; `.w-row--flash` disponível — `6fdc33c`
- [x] 3 — `formContainer: 'dialog' | 'drawer'` no `WCrudView`/`WCrudFormDialog`/config — `7c00efa`

## Onda B (serial)
- [x] 4 — CSS por domínio (`./style/<domínio>.css`, `map.css` = leaflet); exemplo só-CRUD 10,4 KB gzip vs 33,5 KB do agregado

## Pendências conhecidas
- `.w-row--flash`: aplicado pelo `WCrudView` após salvar (tabela); o modo cartão pisca desde a frente `2026-12-18-animacoes-na-suite` (`.w-crud-card--flash`). A edição por célula fica sem, de propósito: grava no Enter, e ação de teclado não anima.
- Fade skeleton → conteúdo: só no `WKpiCard` e na classe `.w-fade-in`. O `WCrudView` fica sem, de propósito: a troca acontece a cada página e filtro.
- O `Drawer` do PrimeVue 4 não tem `appendTo`: a gaveta vai ao `body`, não ao pane da aba (`useTabHost`).
- Overlay ancorado: origem calculada pelo PrimeVue (inline). Conferido abrindo para baixo (`center top` inline, a suíte não declara origem); a abertura para cima ainda não foi reproduzida no navegador.
