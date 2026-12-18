# Notas

- Workspace: trabalho direto na `main`, sem push (o push dispara o deploy das docs).
- Régua: skill `movimento` do catálogo devSkills. Faixas: A cem+/dia ou teclado (não anima) · B dezenas/dia (só gesto) · C de vez em quando (padrão curto) · D raro (pode encantar).
- A faixa de cada componente é julgamento por papel e CSS; os SFCs não foram abertos um a um. Confirme ao mexer.
- `style:check` verde não prova duração por token (`crud.css:991-992` passa hoje).
- 71 `:hover` sem `@media (hover: hover)`; a correção limita o portão aos três que deslocam.

## Decisão por componente

| Componente | Faixa | Decisão |
|---|---|---|
| WChart | B | não anima (refiltra; `utils/chart.ts:209`) |
| WCrudColumnRenderer | A | remove a barra em `width` (`crud.css:338`) |
| WCrudFormDialog | C | anima (já, fluent) |
| WCrudSubview | B | só gesto |
| WCrudView | A | grade parada; literal `crud.css:991` em token; flash em card e célula |
| WEditableTable | A | só gesto |
| WAutoCompleteFK | A | só gesto; overlay já anima no fluent |
| WDatePicker | B | só gesto; overlay já anima no fluent |
| WDateRange | B | não anima |
| WFileUpload | C | não anima |
| WFormRenderer | A | só gesto |
| WImageCropper | D | mantém; regra sai do `<style>` para `form.css` |
| WMarkdownEditor | B | só gesto; glyph-swap sem blur |
| WMoneyInput | A | não anima (digitação) |
| WTransferList | B | só gesto |
| WTreeSelect | B | só gesto |
| WActionBar | A | não anima |
| WAttentionList | B | só gesto |
| WAvatar | A | não anima |
| WButton | A | só gesto (já, fluent) |
| WCalendarGrid | B | só gesto |
| WCheckList | B | não anima |
| WCommandPalette | A | removido (D3): abre na hora |
| WCountUp | C | mantém |
| WDetailHeader | B | não anima |
| WDialog | C | anima (já); 700ms é D1 |
| WDock | D | mantém; curva em token |
| WEmptyState | D | sem entrada automática; figura viva pelo slot `illustration` (exemplo do Fichário no playground) |
| WFlipCard | C | mantém; curva de mover ease-in-out |
| WFormSection | A | não anima |
| WFrequencyDots | B | não anima |
| WGroupedSelectList | B | só gesto (já) |
| WInfoCard | B | não anima |
| WInlineCell | A | só gesto; sem flash: a célula grava no Enter e ação de teclado não anima |
| WKanbanBoard | B | mantém; portão no hover que desloca |
| WKpiCard | C | anima (já, fluent) |
| WKpiGrid | C | parado: o escalonamento foi descartado (o painel recarrega várias vezes por dia); fica o fade do WKpiCard |
| WLoader | C | mantém |
| WMapSelect | C | mantém; pulso infinito em aberto |
| WMarkdownToc | B | só gesto |
| WMarkdownView | B | só gesto |
| WMenu | C | anima (já, fluent) |
| WMeter | C | mantém |
| WNotice | C | não anima |
| WOccupancyRing | C | mantém (exceção D6) |
| WPageHeader | A | não anima |
| WPermissionMatrix | B | não anima |
| WPopover | C | anima (já, fluent) |
| WProgress | C | mantém; laço linear |
| WProgressFlow | C | marcador do passo que virou o atual entra de `--w-scale-enter` (fluent) |
| WQuestionCard | C | mantém; portão no hover que desloca |
| WResourceTimeline | B | só gesto; portão no hover que desloca |
| WSectionAccordion | B | não anima |
| WSectionHeader | A | não anima |
| WSectionPanel | B | só gesto (já) |
| WSegmented | B | só gesto |
| WSkeleton | C | mantém |
| WSplitBar | C | mantém (exceção D6) |
| WStackDialog | C | mantém; token na escala; D8 pelo print |
| WStackDrawer | C | anima (já, fluent) |
| WStatusTag | A | não anima |
| WStepFlow | C | parado: o passo muda pelo clique de quem já olha para ele |
| WStepSection | B | só gesto (já) |
| WTabBar | A | só gesto |
| WTabNav | A | só gesto |
| WTabViewport | A | parado por padrão (D2); `--tab-enter-duration: 380ms` devolve |
