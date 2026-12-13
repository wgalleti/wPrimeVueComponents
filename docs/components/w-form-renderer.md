# WFormRenderer

Componente standalone para renderizar formularios a partir de `FieldDef[]`. Extraido do `WCrudFormDialog` para uso independente em Cards, Dialogs e views complexas.

## Import

```vue
<script setup>
import { WFormRenderer } from '@wgalleti/primevue-components'
</script>
```

## API

<ApiTable name="WFormRenderer" />

## Metodos Expostos (ref)

| Metodo | Retorno | Descricao |
|---|---|---|
| `validateAll()` | `string[]` | Valida, na ordem, `validate` → `required` → `maxLength` em todo campo visível e marca todos os erros de uma vez. Retorna as mensagens (vazio = valido); o foco vai para o primeiro campo inválido |
| `clearErrors()` | `void` | Limpa todas as mensagens de erro |

## Obrigatório e erros

Vazio é `null`, `undefined`, texto só de espaços ou lista vazia; `false` e `0` não são vazios.
Campo obrigatório vazio mostra "X é obrigatório" no campo. O `validateAll` marca todos de uma vez
e leva o foco ao primeiro que barrou (campo de slot: ao controle que usa o `fieldId`; sem ele, rola até
a mensagem). O blur só roda o `validate`.

Campo com erro é reavaliado a cada mudança de valor, dele ou de outro campo (validação cruzada):
o erro some quando o campo fica válido e nunca nasce enquanto se digita. Erro do servidor
(`errors`) some quando o próprio campo muda.

O `update:field` leva um último argumento opcional, `automatico`, `true` só quando o formulário
escreve sozinho (auto-seleção da FK com `autoSelectSingle`, campo calculado). Essas escritas não
contam como alteração não salva. Repasse o argumento: `@update:field="crud.setFormField"`.

## Acessibilidade — rótulo programático

Cada campo ganha um `id` estável e único por instância do form (`${formId}-${field}`, via
`useId()` do Vue — dois forms com o mesmo campo na mesma tela não colidem). O renderer liga:

| O quê | Como |
|---|---|
| rótulo | `<label for>` → `id` do input real (`inputId` do PrimeVue / dos `W*`); no `select`, cujo foco é um `<span role="combobox">`, por `aria-labelledby` + `label-id` (clicar no rótulo foca) |
| obrigatório | `aria-required="true"` (o `*` visual é `aria-hidden`) |
| texto de apoio | `FieldDef.hint` → `<small class="w-crud-form-hint">` ligado por `aria-describedby` |
| erro | `aria-invalid="true"`, mensagem com `role="alert"` e também no `aria-describedby` |
| grupos sem input único (`segmented`, `choice`, `chips`, `transfer`, `image`) | `role="group"` + `aria-labelledby` (+ `aria-required`/`aria-describedby`) |

```ts
{ field: 'lote', label: 'Lote', type: 'text', required: true, hint: 'Como impresso na etiqueta' }
```

O slot `field-{field}` recebe `fieldId` — use-o no seu controle para o `<label>` do renderer
continuar apontando para ele. O erro do campo aparece em linha inteira abaixo do slot:

```vue
<template #field-geo="{ fieldId, formData, setFormField }">
  <WMapSelect :id="fieldId" ... />
</template>
```

## Diferenca entre WFormRenderer e WCrudFormDialog

| | WFormRenderer | WCrudFormDialog |
|---|---|---|
| Dialog | Nao inclui | Inclui (PrimeVue Dialog) |
| Botoes salvar/cancelar | Nao inclui | Inclui |
| Evento save | Nao tem | Emite `save` apos validacao |
| Uso | Embutido em Card, Dialog, qualquer container | Standalone como modal CRUD |

O `WCrudFormDialog` usa `WFormRenderer` internamente — a API externa do dialog nao mudou.

## Grade de colunas e largura da tela

`columns` (ou `fieldGroup.columns`) define a grade no desktop; cada campo ocupa `colSpan`
colunas. As colunas têm sempre a mesma largura — o conteúdo de um campo (um `segmented`
largo, por exemplo) nunca alarga a sua coluna às custas das vizinhas. A grade segue a régua
599 / 839px sozinha, sem a tela pedir:

| Largura | Colunas | `colSpan` |
|---|---|---|
| ≥ 840px | `columns` | como declarado |
| 600–839px (tablet em pé) | no máximo 2 | limitado a 2 |
| ≤ 599px (celular) | 1 | campos empilhados |

## Tipos de Campo Suportados

Todos os tipos do `FieldDef` sao suportados:

| Tipo | Componente PrimeVue | Notas |
|---|---|---|
| `text` | InputText | Suporta `mask` (maska) |
| `email` | InputText type=email | |
| `password` | Password | Com `feedback` opcional |
| `number` | InputNumber | `min`, `max`, `fraction` |
| `currency` | InputNumber | Prefixo R$, 2 decimais |
| `date` | DatePicker | Formato pt-BR |
| `datetime` | DatePicker showTime | Formato 24h |
| `select` | Select | `options`, `optionLabel` |
| `autocomplete` | AutoComplete | Com filtragem local |
| `fk` | WAutoCompleteFK | Busca na API + modal + CRUD inline; `↓` abre a lista, Enter com texto novo cadastra, `autoSelectSingle` (opt-in, default `false`) preenche quando há um registro só |
| `switch` | ToggleSwitch | Com `switchLabel`; com `hint` o interruptor ocupa as duas linhas à esquerda, rótulo em cima e a ajuda embaixo dele |
| `textarea` | Textarea | `rows` configuravel |
| `color` | ColorPicker | Com input hex |
| `cpf_cnpj` | InputText + mask auto | Detecta CPF ou CNPJ |
| `mask` | InputText + maska | Pattern customizado |
| `image` | input file / slot | Upload com slot customizavel |
| `transfer` | WTransferList | Dupla lista com busca |
| `segmented` | markup próprio | Pílulas de escolha única num trilho |
| `choice` | markup próprio | Chips de escolha única, N opções |
| `chips` | markup próprio | Valor múltiplo removível + gatilho + resumo |

### `segmented` — escolha única em trilho

Duas ou três opções curtas dentro de um trilho `--surface-3` (a ativa ganha superfície e sombra).
Lê a mesma tripla `options` / `optionLabel` / `optionValue` do `select`, então trocar um pelo outro
não reescreve o `FieldDef`. Clicar na opção ativa **mantém** a escolha (não desmarca).

```ts
{
  field: 'forma_calculo',
  label: 'Forma de cálculo',
  type: 'segmented',
  options: [
    { label: 'Germinação', value: 'GERMINACAO' },
    { label: 'KG / ha', value: 'KG_HA' },
  ],
}
```

### `choice` — chips de escolha única

Mesma API, N opções, quebrando linha. Selecionado = borda `--primary` + fundo `--primary-soft` +
ícone (`choiceIcon`, default `pi pi-check-circle`; `''` desliga).

```ts
{
  field: 'umidade_solo',
  label: 'Umidade de solo',
  type: 'choice',
  options: [
    { label: 'Pó', value: 'PO' },
    { label: 'Baixa', value: 'BAIXA' },
    { label: 'Adequada', value: 'ADEQUADA' },
  ],
}
```

### Opção desabilitada e descrição (`select` e `choice`)

A opção pode vir com `disabled: true` (aparece, mas não se escolhe) e `description` (segunda
linha, em texto de apoio: o dado que decide a escolha ou o motivo do bloqueio). Para ler a
descrição de outra chave, use `optionDescription` no FieldDef.

```ts
{
  field: 'plano',
  label: 'Plano',
  type: 'select',
  options: [
    { label: 'Básico', value: 'B', description: 'Até 3 corretores' },
    { label: 'Pro', value: 'P', disabled: true, description: 'Exige contrato anual' },
  ],
}
```

### `chips` — valor múltiplo removível

O valor é um **array**. Cada item pode ser o objeto inteiro (rótulo por `optionLabel`, default
`nome`) ou só o id (o rótulo é procurado em `options` por `optionValue`, default `id`; sem match,
mostra o próprio valor). O "x" do chip emite o array sem aquele item.

Quem preenche o campo é outra coisa (um mapa, um modal). Por isso o renderer expõe **dois slots por
campo** — mesmo padrão do `image-{field}`:

| Slot | Onde entra |
|---|---|
| `chips-trigger-{field}` | Depois dos chips: o gatilho ("Selecionar no mapa") |
| `chips-summary-{field}` | À direita, colado na borda: o resumo ("Área total 260 ha") |

```vue
<script setup lang="ts">
const fields = [
  {
    field: 'talhoes',
    label: 'Talhões',
    type: 'chips',
    optionValue: 'id',
    optionLabel: 'nome',
    options: talhoes,
    chipsEmptyLabel: 'Nenhum talhão selecionado',
    chipsRemoveLabel: 'Remover talhão',
  },
]
</script>

<template>
  <WFormRenderer :fields="fields" :form-data="form" :is-editing="false" @update:field="set">
    <template #chips-trigger-talhoes>
      <button type="button" @click="abrirMapa"><i class="pi pi-map" />Selecionar no mapa</button>
    </template>
    <template #chips-summary-talhoes>
      Área total <strong>{{ areaTotal }} ha</strong>
    </template>
  </WFormRenderer>
</template>
```

Os três respeitam `disabled`, `visible`, `required` e `colSpan` como qualquer outro tipo, e nenhum
deles é candidato a foco inicial (não têm campo de digitação).

### Cadastro embutido da FK — slot `fk-after-fields-{campo}`

Um campo `fk` com cadastro embutido (`crud`/`crudFields`) abre o form da entidade num sub-dialog.
Para pôr conteúdo abaixo dos campos desse sub-dialog (um mapa, uma prévia), use o slot
`fk-after-fields-{campo}`: o renderer o repassa ao `after-fields` do `WAutoCompleteFK`. Recebe
`formData` e `isEditing` **do sub-dialog** (não do form da tela) e `setFormField(campo, valor)`.

```vue
<WFormRenderer :fields="fields" :form-data="form" :is-editing="false" @update:field="set">
  <template #fk-after-fields-ponto="{ formData, isEditing, setFormField }">
    <MeuMapa
      :latitude="formData.latitude"
      :longitude="formData.longitude"
      @update:coordenada="({ latitude, longitude }) => {
        setFormField('latitude', latitude)
        setFormField('longitude', longitude)
      }"
    />
  </template>
</WFormRenderer>
```

Assim o mesmo componente da tela da entidade aparece no cadastro embutido, sem cópia.

## Limite de caracteres — `maxLength`

Em `text`, `email`, `password` e `textarea`, `maxLength` vira o `maxlength` nativo: a digitação
para no limite. O contador `n/max` aparece sob o campo — ligado por padrão no `textarea`;
`showCounter` liga ou desliga em qualquer um. O `validateAll` confere o limite de novo (valor que
veio da API maior que o permitido), depois do `validate` e do `required`.

```ts
{ field: 'titulo', label: 'Título', maxLength: 80, showCounter: true },
{ field: 'descricao', label: 'Descrição', type: 'textarea', maxLength: 2000 },
```

## `autocomplete` e `spellcheck`

Também em `text`, `email`, `password` e `textarea`: os dois vão direto ao input nativo. Use
`autocomplete: 'new-password'` na senha que se cadastra (o navegador oferece gerar em vez de
preencher a salva) e `spellcheck: false` em código, placa, e-mail.

```ts
{ field: 'senha', label: 'Senha', type: 'password', autocomplete: 'new-password' },
{ field: 'codigo', label: 'Código', spellcheck: false, autocomplete: 'off' },
```

## Uso Basico — Formulario em Card

```vue
<script setup lang="ts">
import { WFormRenderer } from '@wgalleti/primevue-components'
import type { FieldDef } from '@wgalleti/primevue-components'

const form = reactive({
  nome: '',
  email: '',
  tipo: null,
})

const fields: FieldDef[] = [
  { field: 'nome', label: 'Nome', required: true, colSpan: 0.5 },
  { field: 'email', label: 'Email', type: 'email', colSpan: 0.5 },
  { field: 'tipo', label: 'Tipo', type: 'select', options: [
    { label: 'Pessoa Fisica', value: 'PF' },
    { label: 'Pessoa Juridica', value: 'PJ' },
  ]},
]
</script>

<template>
  <Card>
    <template #content>
      <WFormRenderer
        :fields="fields"
        :form-data="form"
        :is-editing="false"
        @update:field="(f, v) => { (form as Record<string, unknown>)[f] = v }"
      />
    </template>
  </Card>
</template>
```

## Uso com Schemas Centralizados

A pratica recomendada e centralizar as definicoes de `FieldDef[]` em arquivos de schema separados para reutilizacao em multiplos contextos (CRUD, formularios, FK inline).

### Definicao do Schema

```typescript
// src/schemas/core/produto.ts
import type { ColumnDef, FieldDef } from '@wgalleti/primevue-components'

export const produtoColumns: ColumnDef[] = [
  { field: 'nome', header: 'Nome' },
  { field: 'unidade_medida', header: 'Unidade', style: 'width: 8rem' },
  { field: 'preco_medio', header: 'Preco Medio', type: 'currency' },
  { field: 'ativo', header: 'Status', type: 'boolean' },
]

export const produtoForm: FieldDef[] = [
  { field: 'nome', label: 'Nome', required: true },
  { field: 'unidade_medida', label: 'Unidade de Medida', type: 'select', colSpan: 0.5, options: [
    { label: 'Unidade', value: 'UN' },
    { label: 'Litro', value: 'LT' },
    { label: 'Quilograma', value: 'KG' },
  ]},
  { field: 'preco_medio', label: 'Preco Medio', type: 'currency', colSpan: 0.5 },
  { field: 'ativo', label: 'Ativo', type: 'switch', defaultValue: true },
]
```

### Reuso 1 — CRUD (WCrudView)

```vue
<script setup lang="ts">
import { useCrudManager, WCrudView } from '@wgalleti/primevue-components'
import { produtoColumns, produtoForm } from '@/schemas/core/produto'

const crud = useCrudManager({
  endpoint: '/api/v1/produtos/',
  columns: produtoColumns,
  form: produtoForm,
})
</script>

<template>
  <WCrudView :crud="crud" title="Produtos" />
</template>
```

### Reuso 2 — WFormRenderer em view complexa

```vue
<script setup lang="ts">
import { WFormRenderer } from '@wgalleti/primevue-components'
import { compraHeaderForm, compraItemForm } from '@/schemas/estoque/compra'

const form = reactive({ data: new Date(), fornecedor: null, numero_nf: '', observacoes: '' })
const itemForm = reactive({ produto: null, local_estoque: null, quantidade: 0, valor_unitario: 0 })
</script>

<template>
  <!-- Cabecalho da compra -->
  <Card>
    <template #content>
      <WFormRenderer
        :fields="compraHeaderForm"
        :form-data="form"
        :is-editing="!isNovo"
        @update:field="(f, v) => { (form as Record<string, unknown>)[f] = v }"
      />
    </template>
  </Card>

  <!-- Dialog de item -->
  <Dialog v-model:visible="itemDialogVisible" header="Adicionar Item" modal>
    <WFormRenderer
      :fields="compraItemForm"
      :form-data="itemForm"
      :is-editing="editingIndex !== null"
      @update:field="(f, v) => { (itemForm as Record<string, unknown>)[f] = v }"
    />
    <!-- Campo calculado fica fora do schema -->
    <div class="flex flex-col gap-1 mt-4">
      <label class="text-xs font-medium text-muted-color">Total</label>
      <InputNumber
        :model-value="(itemForm.quantidade || 0) * (itemForm.valor_unitario || 0)"
        mode="currency" currency="BRL" locale="pt-BR" disabled
      />
    </div>
  </Dialog>
</template>
```

### Reuso 3 — CRUD inline no WAutoCompleteFK

Os schemas podem alimentar as props `crudFields` e `crudColumns` de campos FK, habilitando CRUD inline no modal de busca.

```typescript
// src/schemas/estoque/compra.ts
import { pessoaColumns, pessoaForm } from '../core/pessoa'
import { produtoColumns, produtoForm } from '../core/produto'
import { localEstoqueColumns, localEstoqueForm } from './local-estoque'

export const compraHeaderForm: FieldDef[] = [
  { field: 'data', label: 'Data', type: 'date', colSpan: 0.5 },
  {
    field: 'fornecedor',
    label: 'Fornecedor',
    type: 'fk',
    endpoint: '/api/v1/pessoas/',
    placeholder: 'Buscar fornecedor...',
    colSpan: 0.5,
    crudFields: pessoaForm,      // habilita criar/editar pessoa no modal FK
    crudColumns: pessoaColumns,
  },
  { field: 'numero_nf', label: 'Numero NF', colSpan: 0.5 },
  { field: 'observacoes', label: 'Observacoes', type: 'textarea' },
]

export const compraItemForm: FieldDef[] = [
  {
    field: 'produto',
    label: 'Produto',
    type: 'fk',
    endpoint: '/api/v1/produtos/',
    placeholder: 'Buscar produto...',
    colSpan: 0.5,
    crudFields: produtoForm,
    crudColumns: produtoColumns,
  },
  {
    field: 'local_estoque',
    label: 'Local de Estoque',
    type: 'fk',
    endpoint: '/api/v1/locais-estoque/',
    placeholder: 'Buscar local...',
    colSpan: 0.5,
    crudFields: localEstoqueForm,
    crudColumns: localEstoqueColumns,
  },
  { field: 'quantidade', label: 'Quantidade', type: 'number', minFractionDigits: 1, maxFractionDigits: 2, colSpan: 0.5 },
  { field: 'valor_unitario', label: 'Valor Unitario', type: 'currency', colSpan: 0.5 },
]
```

## Convencao de Schemas

### Regras

1. **Dados puros** — sem imports de Vue, sem `reactive`, sem componentes
2. **Naming**: `{entidade}Columns`, `{entidade}Form` para entidades simples
3. **Entidades complexas**: adicionar sufixos — `{entidade}HeaderForm`, `{entidade}ItemForm`, `{entidade}ItemColumns`
4. **Campos calculados** (ex: Total) ficam no template da view, fora do schema
5. **Opcoes estaticas** no schema; opcoes dinamicas (da API) sao mergeadas na view

### Helper mergeFieldOverrides

Para customizar schemas base sem duplicar:

```typescript
// src/schemas/shared/options.ts
import type { FieldDef } from '@wgalleti/primevue-components'

export function mergeFieldOverrides(
  base: FieldDef[],
  overrides: Record<string, Partial<FieldDef>>,
): FieldDef[] {
  return base.map((f) => ({ ...f, ...(overrides[f.field] || {}) }))
}
```

```typescript
// Uso: pessoa com campo extra obrigatorio
import { pessoaForm } from '@/schemas/core/pessoa'
import { mergeFieldOverrides } from '@/schemas/shared/options'

const pessoaFornecedorForm = mergeFieldOverrides(pessoaForm, {
  cnpj: { required: true },
})
```

## Validacao

```vue
<script setup lang="ts">
import { WFormRenderer } from '@wgalleti/primevue-components'

const formRef = ref<InstanceType<typeof WFormRenderer>>()

const fields: FieldDef[] = [
  {
    field: 'email',
    label: 'Email',
    type: 'email',
    validate: (v) => {
      if (v && !String(v).includes('@')) return 'Email invalido'
      return null
    },
  },
]

async function salvar() {
  const errors = formRef.value?.validateAll() || []
  if (errors.length) return

  // salvar...
}
</script>

<template>
  <WFormRenderer ref="formRef" :fields="fields" :form-data="form" :is-editing="false"
    @update:field="(f, v) => { (form as Record<string, unknown>)[f] = v }" />
  <Button label="Salvar" @click="salvar" />
</template>
```

## Override de Campo Individual

```vue
<WFormRenderer :fields="fields" :form-data="form" :is-editing="false"
  @update:field="(f, v) => { (form as Record<string, unknown>)[f] = v }">
  <template #field-observacoes="{ formData }">
    <div class="w-crud-form-col-full">
      <label class="w-crud-form-label">Observacoes Especiais</label>
      <Editor v-model="formData.observacoes" />
    </div>
  </template>
</WFormRenderer>
```
