# Tarefas

## Onda A (paralela)
- [x] 1 — preset `./preset` (`WPreset`, peer opcional `@primeuix/themes`) + perfil `data-w-look="fluent"` — `1c3b6ce`
- [x] 2 — `motion.css` opt-in no perfil fluent; `.w-row--flash` disponível — `6fdc33c`
- [x] 3 — `formContainer: 'dialog' | 'drawer'` no `WCrudView`/`WCrudFormDialog`/config — `7c00efa`

## Onda B (serial)
- [x] 4 — CSS por domínio (`./style/<domínio>.css`, `map.css` = leaflet); exemplo só-CRUD 10,4 KB gzip vs 33,5 KB do agregado

## Pendências conhecidas
- Nenhum componente aplica `.w-row--flash` ainda (precisa de um `.vue` marcar a linha salva).
- Fade skeleton → conteúdo não feito: `WSkeleton`/`WLoader` trocam por `v-if` sem classe no conteúdo.
- O `Drawer` do PrimeVue 4 não tem `appendTo`: a gaveta vai ao `body`, não ao pane da aba (`useTabHost`).
- Overlay ancorado sempre cresce do topo, mesmo quando abre para cima.
