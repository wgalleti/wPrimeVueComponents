# WCrudFormDialog

Dialog modal com formulario gerado automaticamente a partir da definicao de campos (`FieldDef[]`).

## Uso

Normalmente voce nao usa este componente diretamente — o `WCrudView` ja o renderiza internamente. Mas ele pode ser usado de forma independente:

```vue
<WCrudFormDialog
  :visible="crud.dialogVisible.value"
  :title="crud.dialogTitle.value"
  :fields="crud.config.form"
  :form-data="crud.formData"
  :is-editing="crud.isEditing.value"
  :saving="crud.saving.value"
  width="600px"
  @update:visible="(v) => { crud.dialogVisible.value = v }"
  @update:field="crud.setFormField"
  @save="crud.save()"
/>
```

## API

<ApiTable name="WCrudFormDialog" />

## Formulario em gaveta

`form-container="drawer"` troca o modal por uma gaveta a direita (`Drawer` do PrimeVue), sem
mudar slots, eventos, foco inicial, Enter/Esc, botoes nem validacao. A largura e a da prop `width`;
abaixo de 599px a gaveta ocupa a tela. No `WCrudView` a opcao e repassada por `form-container`.

```vue
<WCrudFormDialog form-container="drawer" width="560px" ... />
```

## Tipos de Campo Suportados

| Tipo | Componente PrimeVue | Descricao |
|------|---------------------|-----------|
| `text` | `InputText` | Texto simples |
| `email` | `InputText` (type=email) | Email |
| `password` | `Password` | Senha com toggle |
| `number` | `InputNumber` | Numero com locale pt-BR |
| `currency` | `InputNumber` (mode=currency) | Valor monetario BRL |
| `date` | `DatePicker` | Seletor de data |
| `datetime` | `DatePicker` (showTime) | Data e hora |
| `select` | `Select` | Dropdown |
| `autocomplete` | `AutoComplete` | Autocomplete com opcoes locais |
| `fk` | `WAutoCompleteFK` | Autocomplete com busca na API |
| `switch` | `ToggleSwitch` | Toggle on/off |
| `textarea` | `Textarea` | Texto multilinha |
| `color` | `ColorPicker` + `InputText` | Seletor de cor |
| `cpf_cnpj` | `InputText` | CPF/CNPJ com mascara automatica |
| `mask` | `InputText` + maska | Campo com mascara customizada |
| `image` | `input[type=file]` | Upload de imagem |

## Layout do Formulario

O formulario usa um grid de 2 colunas. Controle o span com `colSpan`:

```ts
form: [
  { field: 'nome', label: 'Nome', colSpan: 1 },        // ocupa 2 colunas (padrao)
  { field: 'codigo', label: 'Codigo', colSpan: 0.5 },   // ocupa 1 coluna
  { field: 'preco', label: 'Preco', type: 'currency', colSpan: 0.5 },
]
```

- `colSpan: 1` (padrao) → largura total (2 colunas do grid)
- `colSpan: 0.5` → meia largura (1 coluna do grid)

## Validacao

Campo `required` vazio barra o `save` e o erro aparece no campo, não só no toast. `validate` roda
antes, `maxLength` depois. O argumento opcional `automatico` do `update:field` (escrita do próprio
formulário) não conta como alteração: por isso o `@update:field="crud.setFormField"` repassa tudo.

```ts
form: [
  {
    field: 'cpf',
    label: 'CPF',
    type: 'cpf_cnpj',
    required: true,
    validate: (value) => {
      const digits = String(value).replace(/\D/g, '')
      if (digits.length !== 11) return 'CPF deve ter 11 digitos'
      return null // sem erro
    },
  },
]
```

## Visibilidade Condicional

```ts
form: [
  { field: 'tipo', label: 'Tipo', type: 'select', options: [...] },
  {
    field: 'cnpj',
    label: 'CNPJ',
    type: 'cpf_cnpj',
    visible: (formData) => formData.tipo === 'juridica',
  },
]
```

## Desabilitar em Edicao

```ts
form: [
  { field: 'codigo', label: 'Codigo', disabledOnEdit: true },
]
```

## Autofocus

```ts
form: [
  { field: 'nome', label: 'Nome', autofocus: true },
  // ou especifico por modo:
  { field: 'email', label: 'Email', autofocus: 'create' },
]
```

## Slots

### `field-{field}`

Renderizacao customizada de um campo:

```vue
<template #field-cor="{ field, formData, setFormField }">
  <div class="w-crud-form-col-full">
    <label class="w-crud-form-label">{{ field.label }}</label>
    <MyColorPicker
      :value="formData.cor"
      @change="(v) => setFormField('cor', v)"
    />
  </div>
</template>
```

### `after-fields`

Conteudo depois dos campos e antes do rodape — a previa do que vai ser gravado, um
aviso que depende do preenchimento. Recebe `{ formData, isEditing }`.

### `aside`

Painel ao lado dos campos: o form vira duas colunas (campos a esquerda, painel a
direita, rodape atravessando as duas) e volta a empilhar abaixo de 840px. E o lugar do
"documento filho" que acompanha o preenchimento — as parcelas de um lancamento, os itens
de um pedido — num `WEditableTable`. A largura da coluna vem de `asideWidth` (track do
grid: `'24rem'`, `'2fr'`; default metade). Recebe `{ formData, isEditing }`.

```vue
<WCrudFormDialog v-model:visible="aberto" :fields="campos" :form-data="form" width="72rem" aside-width="28rem" ...>
  <template v-if="parcelado" #aside>
    <WEditableTable v-model="parcelas" :columns="colunasDeParcelas" />
  </template>
</WCrudFormDialog>
```

Passe o slot com `v-if` no `<template>`: sem ele o form fica em uma coluna e o dialog
pode ser mais estreito.

### `footer`

Botoes customizados no rodape:

```vue
<template #footer="{ saving }">
  <Button label="Fechar" severity="secondary" @click="close" />
  <Button label="Salvar e Novo" :loading="saving" @click="saveAndNew" />
  <Button label="Salvar" :loading="saving" @click="save" />
</template>
```
