# Animações na suíte (decisão por componente, aba e paleta paradas, figura viva no estado vazio)

**Problema.** O pedido foi "animação em todos os componentes". A régua de movimento (frequência decide se anima; propósito decide como) faz disso uma decisão escrita por componente, não movimento em todos. Hoje a suíte já anima onde a régua diz que não deve (troca de aba e paleta Ctrl+K, também no visual clássico), tem durações em literal que o `style:check` não vê, hover sem portão de ponteiro fino e figura nenhuma no estado vazio.

**Decisões (2026-12-18).**
- D2 — a aba para de animar no padrão: `--w-tab-enter-duration: 0s` declarado em `tokens.css`; quem quiser o efeito de volta põe `380ms` no app. Aceita como correção ao contrato que `docs/css/motion.md` já publica ("troca de aba fica parada"), então é minor.
- D3 — a paleta Ctrl+K para de animar (ação de teclado nunca anima); o `<style>` de transição do `WCommandPalette.vue` sai. Mesmo raciocínio: minor.
- Versão: minor (2.14.0). Movimento novo entra só atrás de `html[data-w-look="fluent"]`.
- Feature nova, não onda 5 da visual-fluente (fechada; esta toca o clássico). As pendências dela (`2026-12-14-visual-fluente/tasks.md`) entram aqui.

**Recomendações valendo salvo objeção** (detalhe em `notes.md`): D1 modal fluent de 700ms fica, como desvio declarado · D4 `--w-ease-spring` mantém o nome · D5 portão `(hover: hover) and (pointer: fine)` só nos três hovers que deslocam · D6 sai a animação de `width` na célula da grade; flex, stroke e grid ficam como exceção declarada · D7 literais viram token, glyph-swap sem blur · D8 `WStackDialog` decidido pelo print (**em aberto**: o playground não tem `WStackDialog`; por ora só a escala virou o token `--w-scale-enter`) · D9 `.w-chegada` e `.w-fade-in` ficam, com a diferença explicada · D10 `FLASH_MS` vira 380.

**Trilha B (figura viva).** O app preenche o slot `illustration` do `WEmptyState`; a suíte ganha só exemplo e doc. Nenhuma dependência nova no `package.json`.

**Fora.** Dependência de animação no pacote (motion-v, gsap, hairline), animação do ECharts, mudança do modal de 700ms, renomear token.

**Perguntas da onda 0, respondidas pela recomendação (valendo salvo objeção).** O pulso do `WMapSelect` fica, em curva linear (laço contínuo). A onda 3 leva o flash e o passo que mudou; o escalonamento do KPI só entra se `chegou` não disparar a cada recarga. A figura da onda 4 é o Fichário (fichas que o ponteiro folheia).
