# WCrudView

Componente principal que renderiza header, KPIs, DataTable com paginacao/ordenacao server-side e dialog de formulario.

## Uso Basico

```vue
<script setup lang="ts">
import { useCrudManager, WCrudView } from '@wgalleti/primevue-components'

const crud = useCrudManager({
  endpoint: '/api/produtos/',
  columns: [
    { field: 'nome', header: 'Nome', sortable: true },
    { field: 'preco', header: 'Preco', type: 'currency' },
  ],
  form: [
    { field: 'nome', label: 'Nome', required: true },
    { field: 'preco', label: 'Preco', type: 'currency' },
  ],
})
</script>

<template>
  <WCrudView :crud="crud" title="Produtos" subtitle="Gerenciar produtos" />
</template>
```

## API

<ApiTable name="WCrudView" />

## Selecao de linha (`v-model:selectedRow`)

A linha selecionada (a mesma que guia o action rail e o menu de contexto) pode ser
sincronizada com o consumidor via `v-model:selectedRow` — util para espelhar a
selecao em outra visao do mesmo dado (mapa, grafico, painel). Sem o binding, nada
muda: a selecao continua interna.

O componente tambem expoe `scrollToRow(pk)` (via template ref) para o sentido
inverso: selecionou fora (ex.: clique num poligono do mapa), a tabela rola ate a
linha. So alcanca a **pagina atual** — linha em outra pagina nao e buscada; e do
consumidor decidir o que fazer nesse caso.

```vue
<script setup lang="ts">
const crudView = ref()
const linhaSelecionada = ref(null)

function aoSelecionarNoMapa(id) {
  const linha = crud.items.value.find((t) => t.id === id) ?? null
  linhaSelecionada.value = linha
  if (linha) crudView.value?.scrollToRow(id)
}
</script>

<template>
  <WCrudView ref="crudView" :crud="crud" title="Talhoes" v-model:selected-row="linhaSelecionada" />
</template>
```

## Clique na linha

Clique simples numa linha (tabela) ou num card emite `row-click` com a linha. O clique
que cai num elemento com acao propria **nao** conta: botao (acoes de linha, expansor),
link, campo, `label`, checkbox/celula de selecao, item de menu e celula em edicao.

Com `openOnRowClick: true` no config do `useCrudManager`, esse mesmo clique abre a
edicao — o caminho do duplo clique no card (respeita `canEdit: false`; com o flag
ligado o duplo clique nao abre de novo). Default `false`: sem o flag nada muda, o
clique so seleciona e o duplo clique no card abre.

O clique tambem torna a linha **ativa** (`selectedRow`), o alvo das acoes do action rail —
inclusive com `selectionMode: 'multiple'`, onde os checkboxes ficam intocados. Sem linha ativa,
o rail age sobre o unico item marcado (exatamente 1). Sem nenhuma acao (somente leitura: sem
criar, editar, excluir, `rowActions`, imprimir nem CSV) o rail nao e renderizado, e o estado
vazio so convida a criar quando `canCreate` permite.

```ts
const crud = useCrudManager({ endpoint: '/api/pedidos/', columns, form, openOnRowClick: true })
```

```vue
<WCrudView :crud="crud" title="Pedidos" @row-click="(linha) => console.log(linha)" />
```

- **Teclado:** na tabela, Enter na linha focada faz o mesmo que o clique (Espaco so
  seleciona). As linhas so recebem foco com selecao simples — `actionRail` ou
  `contextMenu` ligados e sem `selectionMode: 'multiple'`. Os cards nao sao focaveis.
- **Edicao por celula** (`editMode: 'cell'`): o clique fica com o editor da celula e
  nao abre o dialogo.
- **`cardBare`:** o card cru nao seleciona, nao emite nem abre — o slot `card` cuida.

## Estado na URL (`urlState`)

**Ligado por padrão.** `:url-state="false"` desliga; `url-state="orc"` é o prefixo que separa duas
listas na mesma tela (`orc_page`, `orc_search`...). O estado da lista vive na query da URL via `router.replace`
(nunca `push`): o F5 e a volta a uma aba de rota (`useRouteTabs` guarda o `fullPath`) caem onde
o usuário estava. Exige `vue-router`; sem ele a prop é ignorada (avisa em dev só se você a passou explicitamente).

> **Lista embutida** (em diálogo, aba de detalhe, painel lateral) não é a lista da página e não
> pode escrever na URL dela: passe `:url-state="false"`. Duas listas na mesma tela: um prefixo
> em cada. A suíte não embute `WCrudView` em nenhum componente seu.

| Chave | O que guarda | Fica fora da URL quando |
|---|---|---|
| `search` | busca | vazia |
| `page` | página | é a 1 |
| `sort` | `campo` (asc) ou `-campo` (desc), só de coluna `sortable` | sem ordenação |
| `f_<param>` | filtro de coluna (`ColumnDef.filter`; lista vira CSV) | sem valor |
| `id` | linha selecionada, só com `v-model:selected-row` | sem seleção |
| `novo` | `1`: formulário de criar (ou duplicar) aberto | diálogo fechado |
| `abrir` | pk do registro aberto para editar ou ver | diálogo fechado |

```vue
<WCrudView :crud="crud" title="Imóveis" v-model:selected-row="linha" />
```

- Restaura antes do primeiro fetch: a lista sai em **uma** chamada, já filtrada/paginada.
- Só grava enquanto a rota é a da montagem (telas ocultas das abas de rota não mexem na URL).
- `id` que não está nos itens carregados limpa a seleção e a query, sem aviso; não reabre diálogo.
- Filtros sincronizados: só os declarados em `ColumnDef.filter`. Os do slot `toolbar-filters`, e
  qualquer valor não serializável (objeto, data), ficam fora. O tipo volta pelo `filter.type`
  (`numeric` → número, `boolean` → `true`/`false`, `select` → a opção de mesmo valor).
- Com `persistState`: a URL ganha quando traz `search` ou algum `f_*`; sem eles, o localStorage
  restaura filtros e busca como antes. Página, ordenação e `id` só existem na URL.
- A query da lista é lida na montagem; mudança externa dela depois (outra navegação) não é
  re-aplicada. `novo`/`abrir` são a exceção (abaixo).

### O formulário na URL (`novo`, `abrir`)

Abrir o formulário grava a chave; fechar (salvar, cancelar, descartar) a tira. O F5 mantém o
diálogo aberto e o link compartilhado já abre a tela com o registro — sem nada no app.

- **`abrir=<pk>`** busca o registro pelo id (`crud.fetchById` → `provider.get`), sempre, mesmo com
  `fetchDetailOnEdit` desligado (a linha pode nem estar na página), e abre pelo mesmo caminho do
  clique na linha: edição se `canEdit` não é `false`; senão visualização, se `rowActions` tem a
  ação `view` sem `handler`; senão nada. O registro buscado não é buscado de novo ao abrir.
- O valor de `abrir` só vale com letras, números, `-` e `_` (uuid, inteiro, slug); outro valor é tratado como ausente (a chave sai, sem aviso e sem requisição), e o provedor axios codifica o id no caminho.
- Registro inexistente, sem acesso (404/403) ou erro na busca: nada abre, a chave sai e o toast diz
  "Registro não encontrado." (sem id nem detalhe do servidor).
- **`novo=1`** abre o formulário de criar, se `canCreate` não é `false`; sem permissão, a chave sai
  sem aviso. `novo` e `abrir` juntos: `abrir` ganha e `novo` sai.
- **Duplicar** grava `novo=1`: o F5 reabre o formulário de criar **vazio** (o pré-preenchimento
  não volta).
- **Com a tela montada**, a chave que aparece, muda ou some por fora (link para a mesma tela com
  outro id, URL editada) fecha o que está aberto e abre o novo alvo. Com alteração não salva,
  pergunta antes de descartar; se a pessoa fica, o diálogo continua e a URL volta a mostrá-lo.
  A escrita do próprio componente não dispara esse fluxo. Duas trocas rápidas terminam no último
  alvo; desmontar no meio da busca não abre nada.
- **Formulário próprio do app**: com `canCreate: false`, `canEdit: false` e sem a ação `view` em
  `rowActions`, o formulário embutido não abre de jeito nenhum, e o `WCrudView` **não lê, não
  escreve e não limpa** `novo`/`abrir` — ficam para a tela tratar com o seu componente. O "Ver
  detalhes" fixo do menu de contexto não conta como visualização.
- **Prefixo**: `url-state="orc"` → `orc_novo`, `orc_abrir`. Duas listas na mesma rota precisam de
  prefixos diferentes; sem prefixo as duas reagiriam ao mesmo `abrir` (em dev, a segunda montada
  sem prefixo na mesma rota avisa no console).
- Ficam fora da URL: gaveta de filtros, confirmação de exclusão, cadastro embutido do
  `WAutoCompleteFK` e o `WCrudSubview`.

## Loader de marca

Opt-in: sem `loader` na configuração do plugin (`W_CONFIG_KEY`), nada muda. Com ele, a listagem troca o
esqueleto (tabela e cartões) e o spinner da máscara da recarga pelo `WLoader`, e `loadingDelay` dá lugar
ao `delay`/`minDuration` do loader. A área da lista guarda uma altura mínima por token (não colapsa
antes do atraso). `:skeleton="false"` continua desligando o esqueleto/loader da primeira carga.

## Realce da linha salva

Depois de salvar pelo formulário e recarregar a lista, a linha criada ou atualizada pisca em verde por um instante (`.w-row--flash`). O realce só aparece no perfil fluent; no clássico a classe é inerte.

## Slots

### `header-actions`

Acoes extras no header, ao lado do botao "Novo":

```vue
<WCrudView :crud="crud" title="Produtos">
  <template #header-actions>
    <Button label="Exportar" icon="pi pi-download" severity="secondary" />
  </template>
</WCrudView>
```

### `before-table`

Conteudo entre o header e a tabela (substitui os KPIs):

```vue
<template #before-table>
  <div class="my-custom-stats">...</div>
</template>
```

### `toolbar-start`

Conteúdo no início do toolbar, logo após a busca e **antes** dos filtros de coluna (ex.: um
seletor de contexto que não é filtro).

### `toolbar-filters`

Filtros que o `ColumnDef.filter` não cobre — FK com busca no servidor, alternador de
"sem corretor", período. Renderiza na toolbar do grid, **depois** dos filtros declarativos e
antes do "Limpar filtros". É o único lugar de um filtro; ver [Filtros](#filtros).

```vue
<template #toolbar-filters>
  <WAutoCompleteFK
    :model-value="crud.columnFilters.categoria ?? null"
    v-bind="categoriaFk"
    placeholder="Categoria"
    @update:model-value="(v) => crud.setColumnFilter('categoria', v?.id ?? undefined)"
  />
</template>
```

### `toolbar-actions`

Acoes no final do toolbar:

```vue
<template #toolbar-actions>
  <Button icon="pi pi-refresh" text @click="crud.refresh()" />
</template>
```

### `empty`

Estado vazio customizado:

```vue
<template #empty>
  <div class="text-center p-8">
    <p>Nenhum produto cadastrado</p>
  </div>
</template>
```

### `column-{field}`

Renderizacao customizada de uma coluna:

```vue
<template #column-nome="{ data, value }">
  <strong>{{ value }}</strong>
  <small class="block text-muted">{{ data.codigo }}</small>
</template>
```

### `row-actions`

Acoes customizadas por linha:

```vue
<template #row-actions="{ data, crud }">
  <Button icon="pi pi-eye" text rounded @click="viewDetail(data)" />
  <Button icon="pi pi-pencil" text rounded @click="crud.openEditDialog(data)" />
</template>
```

### `expansion`

Conteudo da linha expandida:

```vue
<WCrudView :crud="crud" title="Pedidos" expandable>
  <template #expansion="{ data }">
    <DataTable :value="data.itens" size="small">
      <Column field="produto" header="Produto" />
      <Column field="quantidade" header="Qtd" />
    </DataTable>
  </template>
</WCrudView>
```

### `form-dialog`

Substitui completamente o dialog de formulario:

```vue
<template #form-dialog="{ crud, dialogWidth }">
  <MyCustomDialog :crud="crud" :width="dialogWidth" />
</template>
```

### `field-{field}`

Renderizacao customizada de um campo do formulario:

```vue
<template #field-descricao="{ field, formData, setFormField }">
  <div class="w-crud-form-col-full">
    <label class="w-crud-form-label">{{ field.label }}</label>
    <MyRichEditor
      :model-value="formData.descricao"
      @update:model-value="(v) => setFormField('descricao', v)"
    />
  </div>
</template>
```

### `image-{field}`

Upload proprio para um campo `type: 'image'`. Diferente do `field-{field}`, o renderer
mantem o rotulo, a largura (`colSpan`), o `hint` e o erro do campo — o slot so troca o
controle (ex.: upload direto para um storage em vez do `WImageCropper`):

```vue
<template #image-foto="{ field, formData }">
  <MeuUpload :model-value="formData.foto" @update:model-value="(v) => crud.setFormField('foto', v)" />
</template>
```

### `after-fields` e `aside`

Os mesmos slots do [WCrudFormDialog](./w-crud-form-dialog): `after-fields` entra depois
dos campos (previa, aviso dependente do preenchimento) e `aside` vira o painel lateral,
com o form em duas colunas — a foto do cadastro ao lado dos campos, o documento filho que
acompanha o preenchimento. A largura do painel vem da prop `aside-width` (default: metade
do dialog). Ambos recebem `{ formData, isEditing }`.

```vue
<WCrudView :crud="crud" title="Professores" dialog-width="760px" aside-width="16rem">
  <template #aside="{ formData }">
    <FotoDoProfessor :path="formData.foto" />
  </template>
</WCrudView>
```

## Formulário em gaveta

Por padrão criar e editar abrem um modal. `form-container="drawer"` (ou `formContainer: 'drawer'`
no config do `useCrudManager`; a prop vence) abre o mesmo formulario numa gaveta a direita: mesmos
campos, slots, validacao, Enter/Esc e botoes. A largura da gaveta e a de `dialog-width` e, abaixo
de 599px, ela vira tela cheia. Vale pelo uso: gaveta para editar olhando a lista; modal para tarefa curta.

```vue
<WCrudView :crud="crud" title="Produtos" dialog-width="560px" form-container="drawer" />
```

A gaveta nao pendura no pane da aba (o `Drawer` do PrimeVue vai ao `body`) e, com `#aside`,
o painel empilha abaixo dos campos.

## Tabela e cards

A visão alterna entre `table` (linha) e `cards` pelo botão da toolbar; `defaultView` decide a
inicial e `persistState` guarda a escolha do usuário em `localStorage`. `cardFields` (sem valor =
todas) limita quantas colunas visíveis entram no card — a **primeira é o título**, as demais viram
`rótulo: valor`. Com `selectionMode: 'multiple'` cada card traz a caixa "Selecionar" (a mesma
seleção da tabela). Se o schema começa com um id técnico, marque a coluna do nome com
`card: 'title'`: ela vira o título do card (primeira posição, fora do corpo), com ou sem
`composed`, e vence a coluna `identity` do modo composto. A tabela da mesa não muda.

### Agrupar linhas

`groupBy` (nome do campo ou função) reúne as linhas sob cabeçalhos recolhíveis, na tabela e nos
cards. Os grupos seguem a ordem da primeira aparição em `crud.items`: para outra ordem, use
`transformItems` ou a ordenação da API. Com mais de um grupo, a toolbar ganha os botões de
expandir e recolher todos.

```vue
<WCrudView
  v-model:collapsed-groups="recolhidos"
  :crud="crud"
  title="Permissões"
  group-by="modulo"
>
  <template #group-meta="{ count }">{{ count }} permissões</template>
</WCrudView>
```

`v-model:collapsedGroups` guarda as chaves recolhidas e é opcional; `groupLabel` troca o texto do
cabeçalho. Os slots `group-header` e `group-meta` recebem `groupKey`, `label`, `items`, `count` e
`collapsed`.

A listagem continua paginada: o grupo vale para o que veio na página e pode continuar na seguinte.
Para ver cada grupo inteiro, peça a lista toda (`pageSize` alto) ou ordene a API pelo mesmo campo.

### Quando a largura força os cards

**A régua é a largura da área da listagem, não a da janela.** Com `cardMode: 'auto'` (default),
a visão é **forçada em `cards`** quando a área ao lado da rail fica **abaixo de 840px**, e o
alternador some: nessa largura não há escolha a oferecer. Com a barra lateral do app, a janela
passa de 840px bem antes da área — por isso a régua não é `@media`. A preferência guardada
(`defaultView`, alternador, `persistState`) **não** é sobrescrita: ela volta intacta quando a
área cresce.

**Acima de 840px é sempre tabela**, mesmo que as colunas não caibam. Nesse caso a tabela **rola
na horizontal** dentro do próprio contêiner em vez de esmagar o título ou ser cortada. Diferente
do [`WEditableTable`](/components/w-editable-table#largura-do-componente), a `WCrudView` em
`auto` não troca para card quando a grade não cabe.

**Lista embutida: `cardMode: 'fit'`.** Num painel lateral ou gaveta de ~700px, a régua de 840
viraria card no desktop uma lista de 4–5 colunas que cabe folgada. Em `fit` a régua de 840 sai
e **só o piso da tabela decide**: card quando a área fica abaixo do piso (a mesma soma da tabela
abaixo), tabela com alternador enquanto as colunas couberem. Uma sonda invisível com a largura
do piso é medida pelo `ResizeObserver`, como no `WEditableTable`; sem colunas o piso é 0 e
nunca vira card. A histerese de 24px e a largura 0 valem igual. As listagens principais seguem
em `auto`. O modo é lido na montagem: trocar entre `auto` e `fit` depois não é suportado.

```vue
<WCrudView :crud="itens" card-mode="fit" />
```

- **Título nunca esmagado:** a coluna do título tem `min-width: var(--w-col-title-min)` (12rem).
  É a primeira coluna visível **sem largura** no `style`: o `Código` de `width: 8rem` que abre o
  schema não é a coluna que se esmaga. Sem nenhuma coluna fluida, é a primeira.
- **Piso da tabela:** o `<table>` recebe `min-width` igual à soma do que cada coluna visível
  precisa. Abaixo disso, o contêiner rola.

| Coluna | Entra no piso com |
| --- | --- |
| Título | `--w-col-title-min`, ou a largura declarada se maior |
| Coluna com `width`/`min-width` no `style` | a largura declarada (`min-width` vence) |
| Demais colunas sem largura | `--w-col-min` (7rem) |
| Seleção múltipla, expansor | `--w-col-narrow` cada |
| Ações de linha (só com `:action-rail="false"`) | a largura da coluna de ações |

Ocultar uma coluna pelo seletor diminui o piso na hora. Para rolar menos, declare larguras
menores nas colunas ou ajuste os tokens `--col-title-min` / `--col-min` no app.

Detalhes que evitam piscar e oscilar:

- **Histerese:** entra no card abaixo de 840 e só volta à tabela com 24px de folga. Trocar de
  visão muda a altura da página e pode pôr ou tirar a barra de rolagem vertical. A folga só vale
  depois de uma troca: o card decidido na montagem volta à tabela assim que a área passa de 840
  (a área que monta 838px enquanto o layout assenta não fica presa em card a 842px).
- **Área com largura 0** (aba inativa, `v-show`, `KeepAlive`): mantém a visão que estava.
- A primeira medida é síncrona no `mount`: o tablet já nasce em cards, sem um quadro de tabela.
- No card, os registros são `listitem` de uma `list` nomeada pelo `title`: o leitor de tela anuncia
  itens onde a tabela anunciava linhas, e uma consulta por papel acha o registro nos dois modos.

| `cardMode` | Comportamento |
| --- | --- |
| `auto` (default) | cards forçados com a área abaixo de 840px; acima, tabela (rolando se precisar) e vale a escolha do usuário |
| `fit` | cards só quando a área fica abaixo do piso da tabela (as colunas não cabem); sem a régua de 840 — para lista embutida |
| `never` | nunca força: a tabela fica em qualquer largura e o alternador continua |
| `always` | sempre cards, sem alternador — vitrine e teste. Para só **começar** em cards e deixar trocar, use `defaultView: 'cards'` |

A medida é a mesma do `WEditableTable` (`useCardFit`); lá, além dos 840, o piso também força o
card. O `fit` da `WCrudView` é o piso sem os 840.

Para desenhar o card inteiro, use o slot `card` (com `cardBare` para remover o chrome padrão).

## Linhas compostas

`composed` (opt-in) troca a linha simples por uma linha de duas alturas — a altura vem do token
de densidade (3.5rem na média, 3rem na compacta) — sem réguas verticais nem zebra: o hover é o
trilho. O cabeçalho fica leve (sem caixa alta) e fixo no scroll. Nada muda para quem não passa
`composed` nem usa os tipos abaixo.

```ts
const columns: ColumnDef[] = [
  { field: 'nome', header: 'Cliente', type: 'identity', avatar: 'foto_url', secondary: 'email' },
  { field: 'valor', header: 'Valor', type: 'currency', secondary: (r) => `${r.parcelas}x` },
  {
    field: 'etapas_feitas',
    header: 'Etapas',
    type: 'progress',
    progress: (r) => ({ of: r.etapas_feitas as number, total: r.etapas_total as number }),
  },
  { field: 'vence_em', header: 'Vence', type: 'relative', dueDate: true },
]
```

```vue
<WCrudView :crud="crud" title="Negócios" composed />
```

- `secondary` (qualquer tipo): segunda linha abafada; nome de campo da linha ou função.
- `empty` (qualquer tipo, opt-in): texto do valor vazio (`null` ou `''`) no lugar do travessão;
  `emptySeverity: 'warn'` pinta com o token de atenção ("Sem corretor"). Sem `empty`, nada muda:
  `null` é "—" e `''` passa como valor.
- `sortField`: campo da ordenação quando difere do `field` — a barra de etapa pode ordenar pela
  data da última atividade.
- `identity`: nome em destaque, `avatar` à esquerda (sem imagem, as iniciais) e `secondary`
  abaixo. Nos cards (`cardMode: 'auto'`) essa coluna vira o título, onde quer que esteja.
- `progress`: mini barra com rótulo `of/total`; `format` troca o rótulo.
- `relative`: "há 3 dias" com a data exata no tooltip e num texto oculto da célula — a linha
  continua casando a data em busca de texto e nos e2e. `dueDate: true` pinta de vermelho o que
  já venceu; `dueDate: (row) => boolean` diz por linha se o prazo ainda está aberto (a cobrança
  quitada não fica vermelha).
- `to` (`identity` e texto): `(row) => RouteLocationRaw | string | undefined` — o valor vira
  RouterLink (sem router, `<a href>` quando string). O clique no link não seleciona a linha.

## Filtros

**Todo filtro mora na toolbar do grid, ao lado da busca** — nunca numa faixa própria acima da
tabela, num painel lateral ou no cabeçalho da página. A ordem na toolbar é fixa: busca →
`toolbar-start` → filtros declarativos (`ColumnDef.filter`) → `toolbar-filters` → "Limpar
filtros" (aparece quando há algum filtro ativo). Na visão em cards a toolbar é a mesma.

O caminho padrão é o **declarativo**, no schema da coluna:

```ts
{ field: 'status', header: 'Situação', filter: { type: 'select', options: STATUS_OPCOES } },
{ field: 'ativo',  header: 'Ativo',    filter: { type: 'boolean' } },
{ field: 'nome',   header: 'Nome',     filter: { type: 'text', param: 'nome__icontains' } },
```

`type`: `text` (com atraso de digitação) · `select` · `boolean` · `numeric`. `param` é o nome
do parâmetro na API (default: o `field`) — tem de existir na allowlist do servidor. O valor vai
para `crud.columnFilters` e a lista reconsulta.

O slot `toolbar-filters` é para o que o declarativo não faz (FK assíncrona, período, toggle) —
ele fala com o mesmo `crud.setColumnFilter`, então "Limpar filtros" limpa os dois. O que **não**
é filtro (um funil clicável, KPIs) fica em `before-table`.

### Celular: drawer de filtros

Abaixo de 600 px (`useBreakpoint().isCelular`) os filtros — declarativos, `toolbar-filters` e
"Limpar filtros" — saem da toolbar e vão para um botão **Filtros** (`pi-filter`) ao lado da
busca/⋮. O botão mostra o número de filtros ativos (a mesma contagem que decide o "Limpar
filtros": `crud.columnFilters`, que o slot também alimenta via `crud.setColumnFilter`) e abre um
drawer por baixo, ancorado no pane da aba. O botão só existe quando há filtro. `filters-drawer="never"`
mantém tudo na toolbar também no celular. Na mesa nada muda.

Um filtro do slot que guarde o valor fora de `crud.columnFilters` não entra no contador. O
conteúdo do slot só é montado enquanto o drawer está aberto.

## Contagem e paginador

O título vem acompanhado da **contagem total do filtro/busca atual** ("32 registros", texto
abafado, `aria-live="polite"` — leitor de tela anuncia quando o filtro muda). O total sai do
`rows` da resposta paginada; sem paginação, do tamanho da lista. Com `showHeader: false` a
contagem vai para a toolbar, ao lado da busca. `hideCount` desliga.

O paginador (tabela e cards) reporta em pt-BR: `1–20 de 132` (`{first}–{last} de
{totalRecords}`).

Com isso o KPI "Total de registros" (`show-kpi`) só faz sentido quando há outros KPIs ao lado
— sozinho, ele repetia a contagem.

## KPIs

```vue
<WCrudView
  :crud="crud"
  title="Produtos"
  show-kpi
  :extra-kpis="[
    { icon: 'pi pi-check', label: 'Ativos', value: '42', color: '#22c55e' },
    { icon: 'pi pi-ban', label: 'Inativos', value: '8', color: '#ef4444' },
  ]"
/>
```

## Row Actions Customizadas

Por padrao, o componente gera botoes de editar e excluir. Para customizar:

```ts
const crud = useCrudManager({
  endpoint: '/api/pedidos/',
  columns: [...],
  form: [...],
  rowActions: [
    {
      action: 'view',
      icon: 'pi pi-eye',
      tooltip: 'Visualizar',
      handler: (data) => router.push(`/pedidos/${data.id}`),
    },
    {
      action: 'edit',
      icon: 'pi pi-pencil',
      tooltip: 'Editar',
    },
    {
      action: 'delete',
      icon: 'pi pi-trash',
      tooltip: 'Excluir',
      severity: 'danger',
      visible: (data) => data.status !== 'finalizado',
    },
    {
      action: 'desativar',
      icon: 'pi pi-ban',
      tooltip: 'Desativar acesso',
      disabled: (data) => data.id === usuarioAtual.id,
      // Desabilitada, a linha diz por quê: vira tooltip, `title` e `aria-label` do botão.
      disabledReason: (data) =>
        data.id === usuarioAtual.id ? 'Você não pode desativar o próprio acesso' : undefined,
    },
  ],
})
```

`disabledReason(row)` acompanha `disabled(row)`: com a ação bloqueada na linha, o motivo
substitui o `tooltip` na dica e no `title`; o nome acessível fica `"<tooltip>: <motivo>"` (a ação
continua nomeada).

### `severity` em ação

Cor de status nunca é cor de botão. Em ação de linha, card e trilho só `danger` muda o botão
(vermelho); o resto vira `ghost`. Em `bulkActions`, `danger` é vermelho e o resto, `primary`.
`success`, `warn`, `info` e `contrast` são `@deprecated`: continuam no tipo, são ignorados e
emitem aviso em DEV (uma vez por ação).
