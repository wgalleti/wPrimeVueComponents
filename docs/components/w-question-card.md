# WQuestionCard

**Cartão-pergunta**: o cartão que abre cada bloco do Início. `title` é a resposta curta
("Turma Kids") e `question` a linha de apoio sob ele ("Segunda · 18h").

- `tone`: `default`, `dark` (o cartão principal, na cor da casca), `soft` e `highlight` (o destaque
  único da região, texto escuro).
- É uma `section` nomeada pelo título (`aria-labelledby`); `headingLevel` escolhe `h1` a `h6`.
- Com `to` vira um `RouterLink` (exige `vue-router`); com `@click`, um botão de teclado; sem nenhum
  dos dois, fica estático e fora do Tab. Hover levanta o cartão (sem movimento se o usuário pede menos).
- Slots: `default` (corpo), `actions` (rodapé de botões) e `aside` (canto do cabeçalho: seta, chip).
- Na grade, o knob `--w-col-span` diz quantas colunas ele ocupa; até 839 px ocupa a linha toda.

## API

<ApiTable name="WQuestionCard" />

## Exemplo

```vue
<div class="minha-grade">
  <WQuestionCard tone="dark" title="Aula agora" question="Quem está no tatame?" :style="{ '--w-col-span': 2 }" @click="abrirChamada">
    <WSplitBar :segments="placar" />
  </WQuestionCard>
  <WQuestionCard tone="soft" title="Cobranças" question="O que vence hoje?" :to="{ name: 'cobrancas' }" />
</div>
```
