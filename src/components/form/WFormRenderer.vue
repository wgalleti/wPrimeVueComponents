<script setup lang="ts">
import { computed, inject, nextTick, reactive, ref, isRef, watch, useId, useSlots } from 'vue'
import { vMaska } from 'maska/vue'
import { isFieldVisible, validateFieldRecord } from '@/utils/formRecord'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Select from 'primevue/select'
import AutoComplete from 'primevue/autocomplete'
import ToggleSwitch from 'primevue/toggleswitch'
import ColorPicker from 'primevue/colorpicker'
import Password from 'primevue/password'
import type { FieldDef, FieldSubRowsFetch } from '@/types/field'
import WAutoCompleteFK from '@/components/form/WAutoCompleteFK.vue'
import WDatePicker from '@/components/form/WDatePicker.vue'
import WMoneyInput from '@/components/form/WMoneyInput.vue'
import WImageCropper from '@/components/form/WImageCropper.vue'
import WTransferList from '@/components/form/WTransferList.vue'
import { lookupCep } from '@/utils/cep'
import { W_CONFIG_KEY, type WPluginConfig } from '@/types/plugin'

const props = withDefaults(
  defineProps<{
    fields: FieldDef[]
    formData: Record<string, unknown>
    isEditing: boolean
    disabled?: boolean
    /** Nº de colunas do grid (default 2). Campos ocupam frações via `colSpan`;
     *  grupos podem sobrepor via `fieldGroup.columns`. */
    columns?: number
    /** Erros vindos do servidor (`{ campo: mensagem }`), ex.: 400 da API. Aparecem no campo como o `validate`. */
    errors?: Record<string, string>
  }>(),
  {
    disabled: false,
    columns: 2,
  },
)

const emit = defineEmits<{
  /** `automatico`: escrita do próprio formulário (calculado, auto-seleção da FK), não do usuário. */
  'update:field': [field: string, value: unknown, automatico?: boolean]
}>()
const slots = useSlots()

const fieldErrors = reactive<Record<string, string | null>>({})

// Erros do servidor entram no mesmo mapa do `validate`; o que saiu do conjunto é limpo.
let serverKeys = new Set<string>()
// Mensagem do servidor que o usuário já corrigiu: enquanto o consumidor seguir mandando a
// MESMA mensagem para a chave (objeto fixo, ou re-render com literal), ela não volta. O
// próximo salvar zera: a mesma recusa, de novo, tem de aparecer.
let cleared: Record<string, string> = {}
watch(
  () => props.errors,
  (errs) => {
    for (const k of serverKeys) fieldErrors[k] = null
    serverKeys = new Set()
    for (const k of Object.keys(cleared)) if (errs?.[k] !== cleared[k]) delete cleared[k]
    for (const k of Object.keys(errs ?? {})) {
      if (cleared[k] !== undefined) continue
      serverKeys.add(k)
      fieldErrors[k] = errs![k]
    }
  },
  { deep: true, immediate: true },
)

// --- Acessibilidade: ids estáveis por instância ---------------------------
// Cada campo ganha `${formId}-${field}`: o `<label for>` aponta para o input, o
// texto de apoio e o erro entram por `aria-describedby`, obrigatório vira
// `aria-required` e erro vira `aria-invalid`. Componentes cujo foco não é um
// elemento rotulável (Select, grupos de pílulas) recebem `aria-labelledby`.

const formId = useId()

function fieldId(field: FieldDef): string {
  return `${formId}-${field.field}`
}

function labelId(field: FieldDef): string {
  return `${fieldId(field)}-label`
}

function hintId(field: FieldDef): string {
  return `${fieldId(field)}-hint`
}

function errorId(field: FieldDef): string {
  return `${fieldId(field)}-error`
}

/** Erro visível do campo: o de CEP tem prioridade (mesma ordem do template). */
function fieldError(field: FieldDef): string | null {
  return cepError[field.field] ?? fieldErrors[field.field] ?? null
}

function describedBy(field: FieldDef): string | undefined {
  const ids: string[] = []
  if (field.hint) ids.push(hintId(field))
  if (fieldError(field)) ids.push(errorId(field))
  return ids.length ? ids.join(' ') : undefined
}

/** Atributos ARIA do controle (sem `id` — para quem recebe o id por prop própria). */
function ariaAttrs(field: FieldDef): Record<string, string | undefined> {
  return {
    'aria-labelledby': labelId(field),
    'aria-describedby': describedBy(field),
    'aria-required': field.required ? 'true' : undefined,
    'aria-invalid': fieldError(field) ? 'true' : undefined,
  }
}

/** `id` + ARIA, para controles cujo root É o `<input>` (InputText, Textarea). */
function inputAttrs(field: FieldDef): Record<string, string | undefined> {
  return { id: fieldId(field), ...ariaAttrs(field) }
}

/** Atributos nativos dos campos de digitação livre (text, email, password, textarea). */
function textAttrs(field: FieldDef): Record<string, string | number | undefined> {
  return {
    maxlength: field.maxLength,
    autocomplete: field.autocomplete,
    spellcheck: field.spellcheck == null ? undefined : String(field.spellcheck),
  }
}

/** `inputAttrs` + atributos de digitação, para InputText/Textarea. */
function textInputAttrs(field: FieldDef): Record<string, string | number | undefined> {
  return { ...inputAttrs(field), ...textAttrs(field) }
}

/** Contador "n/max": com `maxLength`, ligado por padrão só no textarea. */
function showsCounter(field: FieldDef): boolean {
  if (!field.maxLength) return false
  return field.showCounter ?? field.type === 'textarea'
}

function charCount(field: FieldDef): number {
  const v = props.formData[field.field]
  return v == null ? 0 : String(v).length
}

/** Grupos sem input único (pílulas, chips, transfer, imagem): rotulados pelo label. */
function groupAttrs(field: FieldDef): Record<string, string | undefined> {
  return {
    id: fieldId(field),
    'aria-labelledby': labelId(field),
    'aria-describedby': describedBy(field),
    'aria-required': field.required ? 'true' : undefined,
    'aria-invalid': fieldError(field) ? 'true' : undefined,
  }
}

// --- CEP state ---
// Ordem da consulta: a do campo, a do plugin, o ViaCEP (também quando não há plugin, ex.: teste).
const pluginConfig = inject<WPluginConfig | undefined>(W_CONFIG_KEY, undefined)

const cepLoading = reactive<Record<string, boolean>>({})
const cepError = reactive<Record<string, string | null>>({})
const cepTimers = reactive<Record<string, ReturnType<typeof setTimeout> | null>>({})

function onCepInput(field: FieldDef, event: Event) {
  const raw = (event.target as HTMLInputElement).value
  const digits = raw.replace(/\D/g, '')
  emit('update:field', field.field, raw)

  // Clear previous error
  cepError[field.field] = null

  // Clear pending timer
  if (cepTimers[field.field]) {
    clearTimeout(cepTimers[field.field]!)
    cepTimers[field.field] = null
  }

  if (digits.length === 8) {
    cepTimers[field.field] = setTimeout(async () => {
      cepLoading[field.field] = true
      cepError[field.field] = null
      try {
        const lookup = field.cepLookup ?? pluginConfig?.cepLookup ?? lookupCep
        // Consulta que lança (rede, 5xx da API do app) cai no mesmo aviso de "não encontrado".
        const result = await lookup(digits).catch(() => null)
        if (!result) {
          cepError[field.field] = 'CEP não encontrado. Preencha os campos manualmente.'
        } else {
          // Fill mapped fields, but only when currently empty
          const mapping = field.cepFields || {}
          const keys = Object.keys(mapping) as Array<keyof typeof mapping>
          for (const key of keys) {
            const targetField = mapping[key]
            if (!targetField) continue
            const existing = props.formData[targetField]
            if (existing == null || existing === '') {
              emit('update:field', targetField, result[key] ?? '')
            }
          }
        }
      } finally {
        cepLoading[field.field] = false
      }
    }, 400)
  }
}

// --- Visibility & Disabled ---

const visibleFields = computed(() =>
  props.fields.filter((f) => isFieldVisible(f, props.formData, props.isEditing)),
)

function isFieldDisabled(field: FieldDef): boolean {
  if (props.disabled) return true
  // Somente-leitura / calculado → sempre desabilitado (o valor ainda vai no payload).
  if (field.readonly || field.computed) return true
  if (field.disabledOnEdit && props.isEditing) return true
  if (typeof field.disabled === 'function') return field.disabled(props.formData, props.isEditing)
  return !!field.disabled
}

/** Indireção tipada do `subRows`: devolver a função direto no template fazia o
 * vue-tsc entrar no ciclo WFormRenderer → WAutoCompleteFK → WCrudFormDialog e
 * degradar tudo para `any`. */
function subRowsFetchDe(field: FieldDef): FieldSubRowsFetch | undefined {
  return field.subRows
}

/** Resolve `endpointParams` estático ou por função (contexto do pai). */
function resolveEndpointParams(field: FieldDef) {
  const ep = field.endpointParams
  return typeof ep === 'function' ? ep() : ep
}

// --- Campos calculados ---
// Derivam o valor dos demais campos e o escrevem de volta no formData (para irem no
// payload). O SOURCE do watch chama `calculate` — assim as dependências reativas exatas
// (ex.: `formData.produto.unidade_medida`) são coletadas e o watch dispara quando elas
// mudam. (Um `watch(() => formData, …, { deep })` não reage de forma confiável ao
// `formData` que chega por prop no fluxo do WCrudFormDialog.) Só emite quando o valor
// muda de fato (o `!==` evita laço). A função `calculate` deve cair no valor atual quando
// não puder derivar (ex.: na edição, com a FK já como id).
const calculatedFields = computed(() =>
  props.fields.filter((f) => typeof f.calculate === 'function'),
)

watch(
  () => calculatedFields.value.map((f) => f.calculate!(props.formData, props.isEditing)),
  (nexts) => {
    calculatedFields.value.forEach((f, i) => {
      if (props.formData[f.field] !== nexts[i]) emit('update:field', f.field, nexts[i], true)
    })
  },
  { immediate: true },
)

function unwrapRef<V>(val: V): V extends import('vue').Ref<infer U> ? U : V {
  return isRef(val) ? ((val as { value: unknown }).value as never) : (val as never)
}

// --- Autofocus ---

const autofocusField = computed(() => {
  const mode = props.isEditing ? 'edit' : 'create'
  const explicit = props.fields.find((f) => f.autofocus === true || f.autofocus === mode)
  if (explicit) return explicit.field
  const first = visibleFields.value.find((f) => {
    // Tipos sem campo de digitação não são candidatos a foco inicial.
    const semInput = ['switch', 'fk', 'select', 'image', 'segmented', 'choice', 'chips', 'transfer']
    if (f.type && semInput.includes(f.type)) return false
    if (f.disabled === true) return false
    if (f.disabledOnEdit && props.isEditing) return false
    return true
  })
  return first?.field ?? null
})

function shouldAutofocus(field: FieldDef): boolean {
  return field.field === autofocusField.value
}

/**
 * Marca o input nativo do campo de foco com o atributo `autofocus`.
 *
 * Existe porque o `focus()` do Dialog do PrimeVue procura `[autofocus]` dentro do
 * conteúdo e, não achando, foca o botão de fechar. Componentes como o InputNumber
 * não declaram a prop `autofocus` — o atributo cairia no `<span>` da raiz, que não
 * é focável — e o form abria com o foco no "X". O atributo é posto DEPOIS da
 * inserção no DOM (em `mounted`), então não dispara foco nativo por conta própria:
 * ele só deixa o rastro que o Dialog procura.
 */
const vFocusMarker = {
  mounted(el: HTMLElement, binding: { value?: boolean }): void {
    if (!binding.value) return
    el.querySelector('input, textarea')?.setAttribute('autofocus', '')
  },
}

/**
 * O rastro `autofocus` acompanha o campo onde a pessoa já está. O Dialog só chama o
 * `focus()` quando termina de entrar; se a pessoa já clicou e digitou noutro campo
 * durante a entrada, o foco voltaria ao primeiro campo e fecharia a lista que ela abriu.
 */
function onFocusIn(e: FocusEvent): void {
  const alvo = e.target
  if (!(alvo instanceof HTMLElement) || !alvo.matches('input, textarea')) return
  if (alvo.hasAttribute('autofocus')) return
  rootEl.value?.querySelectorAll('[autofocus]').forEach((el) => el.removeAttribute('autofocus'))
  alvo.setAttribute('autofocus', '')
}

// --- Mask format conversion (PrimeVue InputMask -> maska) ---

function convertMask(mask?: string): string | undefined {
  if (!mask) return undefined
  return mask.replace(/9/g, '#').replace(/a/g, 'S').replace(/\*/g, 'X')
}

// --- CPF/CNPJ inline mask ---

function displayCpfCnpj(value: unknown): string {
  if (!value) return ''
  const digits = String(value).replace(/\D/g, '').slice(0, 14)
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
  }
  return digits
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2')
}

function onCpfCnpjInput(fieldName: string, event: Event) {
  const raw = (event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 14)
  emit('update:field', fieldName, raw)
}

// --- AutoComplete local (para type=autocomplete com options) ---

const autocompleteSuggestions = reactive<Record<string, unknown[]>>({})

function getAutocompleteValue(field: FieldDef) {
  const val = props.formData[field.field]
  if (val == null) return null
  const optionValue = field.optionValue || 'value'
  const options = unwrapRef(field.options) || []
  return (options as Record<string, unknown>[]).find((o) => o[optionValue] === val) ?? null
}

function getFilteredSuggestions(field: FieldDef) {
  return autocompleteSuggestions[field.field] || []
}

function onAutocompleteSearch(field: FieldDef, event: { query: string }) {
  const query = (event.query || '').toLowerCase()
  const options = unwrapRef(field.options) || []
  const optionLabel = field.optionLabel || 'label'
  autocompleteSuggestions[field.field] = (options as Record<string, unknown>[]).filter((o) =>
    String(o[optionLabel] || '')
      .toLowerCase()
      .includes(query),
  )
}

function onAutocompleteSelect(field: FieldDef, event: { value: Record<string, unknown> }) {
  const optionValue = field.optionValue || 'value'
  emit('update:field', field.field, event.value[optionValue])
}

// --- Options (segmented / choice / chips) ---
// Os três tipos leem a MESMA tripla `options`/`optionLabel`/`optionValue` do
// select — quem troca um Select por pílulas não reescreve o FieldDef.

function fieldOptions(field: FieldDef): Record<string, unknown>[] {
  return (unwrapRef(field.options) || []) as Record<string, unknown>[]
}

function optionLabelOf(field: FieldDef, option: Record<string, unknown>): string {
  return String(option[field.optionLabel || 'label'] ?? '')
}

function optionValueOf(field: FieldDef, option: Record<string, unknown>): unknown {
  return option[field.optionValue || 'value']
}

/** Segunda linha da opção (`select`/`choice`): a chave `optionDescription`, default `description`. */
function optionDescriptionOf(field: FieldDef, option: Record<string, unknown>): string {
  const v = option[field.optionDescription || 'description']
  return v == null ? '' : String(v)
}

function isOptionDisabled(option: Record<string, unknown>): boolean {
  return option.disabled === true
}

function isOptionSelected(field: FieldDef, option: Record<string, unknown>): boolean {
  const atual = props.formData[field.field]
  const valor = optionValueOf(field, option)
  return field.multiple ? Array.isArray(atual) && atual.includes(valor) : atual === valor
}

/** Escolha única: clicar na opção ativa mantém a escolha; com `multiple`, alterna. */
function pickOption(field: FieldDef, option: Record<string, unknown>) {
  if (isFieldDisabled(field) || isOptionDisabled(option)) return
  const valor = optionValueOf(field, option)
  if (!field.multiple) return emit('update:field', field.field, valor)
  // Várias escolhas: alterna a opção sem mutar o array recebido.
  const atual = Array.isArray(props.formData[field.field])
    ? (props.formData[field.field] as unknown[])
    : []
  emit(
    'update:field',
    field.field,
    atual.includes(valor) ? atual.filter((v) => v !== valor) : [...atual, valor],
  )
}

// --- Chips (valor múltiplo, removível) ---
// O valor é um ARRAY. Cada item pode ser o objeto inteiro (usa `optionLabel`) ou
// só o id (procura o rótulo em `options`; sem match, mostra o próprio valor).

interface ChipEntry {
  key: string
  label: string
}

function chipEntries(field: FieldDef): ChipEntry[] {
  const raw = props.formData[field.field]
  if (!Array.isArray(raw)) return []
  const labelKey = field.optionLabel || 'nome'
  const valueKey = field.optionValue || 'id'
  const options = fieldOptions(field)

  return raw.map((item, index) => {
    if (item !== null && typeof item === 'object') {
      const obj = item as Record<string, unknown>
      return { key: String(obj[valueKey] ?? index), label: String(obj[labelKey] ?? '') }
    }
    const match = options.find((o) => o[valueKey] === item)
    return {
      key: String(item ?? index),
      label: match ? String(match[labelKey] ?? item) : String(item),
    }
  })
}

function removeChip(field: FieldDef, index: number) {
  if (isFieldDisabled(field)) return
  const raw = props.formData[field.field]
  if (!Array.isArray(raw)) return
  emit(
    'update:field',
    field.field,
    raw.filter((_, i) => i !== index),
  )
}

function validateContext() {
  return { formData: props.formData, isEditing: Boolean(props.isEditing) }
}

// Entrada livre: o rascunho digitado por campo vive aqui até o Enter. Ligada por padrão
// quando a tela não trouxe um gatilho próprio — é o que deixa UM FieldDef servir tanto no
// CRUD da tela quanto no CRUD embutido de uma FK, que não repassa slots.
const chipDraft = reactive<Record<string, string>>({})

function chipsHasInput(field: FieldDef): boolean {
  if (field.chipsInput === false) return false
  if (field.chipsInput === true) return true
  return !slots[`chips-trigger-${field.field}`]
}

function addChipFromDraft(field: FieldDef) {
  if (isFieldDisabled(field)) return
  const texto = (chipDraft[field.field] ?? '').trim()
  if (!texto) return
  const atual = props.formData[field.field]
  const lista = Array.isArray(atual) ? atual : []
  chipDraft[field.field] = ''
  if (lista.some((item) => String(item) === texto)) return
  emit('update:field', field.field, [...lista, texto])
}

function removeLastChipIfEmpty(field: FieldDef, event: KeyboardEvent) {
  if ((chipDraft[field.field] ?? '') !== '') return
  const atual = props.formData[field.field]
  if (!Array.isArray(atual) || !atual.length) return
  event.preventDefault()
  removeChip(field, atual.length - 1)
}

// --- Color ---

function getColorPickerValue(field: FieldDef): string {
  const val = props.formData[field.field]
  return val ? String(val).replace('#', '') : 'FFFFFF'
}

function onColorChange(field: FieldDef, value: string) {
  emit('update:field', field.field, `#${value}`)
}

// --- Drill-down (filtro em cascata das FKs) ---

/** Resolve o `dependsOn` do campo em filtros já com o valor atual do formulário. */
function resolveDrilldown(field: FieldDef) {
  const dep = field.dependsOn
  if (!dep) return undefined
  const list = Array.isArray(dep) ? dep : [dep]
  return list.map((d) => ({
    field: d.param || d.field,
    value: props.formData[d.field],
    required: d.required,
  }))
}

// --- Validation ---

function validateField(field: FieldDef) {
  if (typeof field.validate === 'function') {
    const error = field.validate(props.formData[field.field], validateContext())
    // Passar pelo campo sem mudar o valor não desfaz a recusa do servidor.
    if (!error && serverKeys.has(field.field)) return
    forgetOrigin(field.field)
    fieldErrors[field.field] = error || null
  }
}

/** O erro passa a ser do cliente: deixa de contar como do servidor ou do cropper. */
function forgetOrigin(k: string) {
  serverKeys.delete(k)
  imageKeys.delete(k)
}

/**
 * Só campos visíveis: um `validate` de campo oculto barraria o save sem ter onde
 * mostrar o erro (o campo não está na tela). O erro de campo que ficou oculto é
 * limpo para não reaparecer se ele voltar.
 */
function validateAll(): string[] {
  const errors: string[] = []
  const reprovados = new Set<string>()
  cleared = {}
  for (const field of props.fields) {
    if (!isFieldVisible(field, props.formData, props.isEditing)) {
      fieldErrors[field.field] = null
      continue
    }
    const error = validateFieldRecord(field, props.formData, props.isEditing)
    // Recusa do servidor ou do cropper em valor que não mudou: não barra, mas segue à vista.
    if (!error && (serverKeys.has(field.field) || imageKeys.has(field.field))) continue
    forgetOrigin(field.field)
    fieldErrors[field.field] = error
    if (!error) continue
    errors.push(error)
    reprovados.add(field.field)
  }
  // O erro pode estar fora da área visível do diálogo: sem levar o usuário até ele,
  // o save barrado seria uma falha silenciosa.
  if (errors.length) void nextTick(() => focusFirstError(reprovados))
  return errors
}

const rootEl = ref<HTMLElement | null>(null)
const FOCUSABLE = 'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'

/** Primeiro reprovado na ordem da tela: foco no controle, ou rola até a mensagem do campo de slot. */
function focusFirstError(reprovados: Set<string>) {
  const field = groupedFields.value.flatMap((g) => g.fields).find((f) => reprovados.has(f.field))
  if (!field) return
  const porId = (id: string) => rootEl.value?.querySelector<HTMLElement>(`[id="${id}"]`)
  const alvo = porId(fieldId(field))
  // Grupo (pílulas, chips, transfer) leva o id no contêiner: foca o 1º controle dentro.
  const foco = alvo?.matches(FOCUSABLE) ? alvo : alvo?.querySelector<HTMLElement>(FOCUSABLE)
  if (foco) foco.focus()
  else porId(errorId(field))?.scrollIntoView?.({ block: 'nearest' })
}

function clearErrors() {
  cleared = {}
  Object.keys(fieldErrors).forEach((k) => {
    forgetOrigin(k)
    delete fieldErrors[k]
  })
}

// --- Erro some ao corrigir o valor ---
// Só reavalia campo que JÁ tem erro (nunca cria: erro novo é do blur/save). O getter lê o
// valor de cada campo (o watch deep de `formData` por prop não é confiável, como no
// `calculate`) e a comparação é por NOME e por identidade — `props.fields` pode trocar.
const imageKeys = new Set<string>() // erro do WImageCropper: só some quando o próprio valor muda
watch(
  () => Object.fromEntries(props.fields.map((f) => [f.field, props.formData[f.field]])),
  (atual, anterior) => {
    for (const f of props.fields) {
      const k = f.field
      if (!fieldErrors[k] || !isFieldVisible(f, props.formData, props.isEditing)) continue
      const mudou = k in anterior && !Object.is(anterior[k], atual[k])
      if (!mudou && (serverKeys.has(k) || imageKeys.has(k))) continue
      if (mudou) {
        if (serverKeys.has(k)) cleared[k] = fieldErrors[k]!
        forgetOrigin(k)
      }
      // Quem NÃO mudou também reavalia (validação cruzada: corrigir o início limpa o fim).
      fieldErrors[k] = validateFieldRecord(f, props.formData, props.isEditing)
    }
  },
)

function onImageError(field: FieldDef, msg: string) {
  fieldErrors[field.field] = msg
  imageKeys.add(field.field)
}

// --- Field Groups ---

interface FieldGroup {
  id: string
  title?: string
  description?: string
  columns?: number
  fields: FieldDef[]
}

// --- Grid columns / span ---

function groupColumns(group: FieldGroup): number {
  return Math.max(1, Math.floor(group.columns ?? props.columns))
}

/** Resolve o colSpan do campo em nº de colunas do grid do grupo.
 *  - omitido ou 'full' → linha inteira
 *  - 0.5 → metade da linha (independe do nº de colunas)
 *  - inteiro ≥ 1 → N colunas (limitado ao total) */
function fieldSpan(field: FieldDef, cols: number): number {
  const span = field.colSpan
  if (span == null || span === 'full') return cols
  if (span === 0.5) return Math.max(1, Math.round(cols / 2))
  return Math.min(Math.max(1, Math.floor(span)), cols)
}

function fieldSpanStyle(field: FieldDef, group: FieldGroup) {
  const span = { '--w-col-span': fieldSpan(field, groupColumns(group)) }
  // `--w-col-start: 1` força linha nova; o CSS monta `início / span` (sobrescrever o
  // grid-column-start em linha zeraria o span das classes).
  return field.newRow ? { ...span, '--w-col-start': 1 } : span
}

function warnUnknownType(field: FieldDef) {
  if (import.meta.env.DEV) {
    console.warn(
      `[WFormRenderer] campo "${field.field}": type "${String(field.type)}" não existe em FieldType — renderizado como texto.`,
    )
  }
}

function fieldSpanClass(field: FieldDef, group: FieldGroup): string {
  return fieldSpan(field, groupColumns(group)) === groupColumns(group)
    ? 'w-crud-form-col-full'
    : 'w-crud-form-col-half'
}

const groupedFields = computed((): FieldGroup[] => {
  const groupMap = new Map<string, FieldGroup>()
  const groupOrder: string[] = []
  const groupExplicitOrder = new Map<string, number>()

  for (const field of visibleFields.value) {
    const groupId = field.fieldGroup?.id ?? '__default__'

    if (!groupMap.has(groupId)) {
      groupMap.set(groupId, {
        id: groupId,
        title: field.fieldGroup?.title,
        description: field.fieldGroup?.description,
        columns: field.fieldGroup?.columns,
        fields: [],
      })
      groupOrder.push(groupId)
      if (field.fieldGroup?.order != null) {
        groupExplicitOrder.set(groupId, field.fieldGroup.order)
      }
    }

    groupMap.get(groupId)!.fields.push(field)
  }

  return groupOrder
    .slice()
    .sort((a, b) => {
      const orderA = groupExplicitOrder.get(a)
      const orderB = groupExplicitOrder.get(b)
      if (orderA != null && orderB != null) return orderA - orderB
      if (orderA != null) return -1
      if (orderB != null) return 1
      return groupOrder.indexOf(a) - groupOrder.indexOf(b)
    })
    .map((id) => groupMap.get(id)!)
})

defineExpose({ validateAll, clearErrors })
</script>

<template>
  <div ref="rootEl" class="w-crud-form" @focusin="onFocusIn">
    <div v-for="group in groupedFields" :key="group.id" class="w-crud-form-group">
      <div v-if="group.title" class="w-crud-form-group-header">
        <h3 class="w-crud-form-group-title">{{ group.title }}</h3>
        <p v-if="group.description" class="w-crud-form-group-desc">{{ group.description }}</p>
      </div>
      <div class="w-crud-form-fields" :style="{ '--w-form-cols': groupColumns(group) }">
        <template v-for="field in group.fields" :key="field.field">
          <slot
            :name="`field-${field.field}`"
            :field="field"
            :form-data="formData"
            :is-editing="isEditing"
            :field-id="fieldId(field)"
            :set-form-field="(f: string, v: unknown) => emit('update:field', f, v)"
          >
            <!-- Switch -->
            <div
              v-if="field.type === 'switch'"
              class="w-crud-form-switch"
              :class="{ 'w-crud-form-switch--hint': field.hint || fieldError(field) }"
              :style="fieldSpanStyle(field, group)"
            >
              <ToggleSwitch
                :model-value="formData[field.field] as boolean"
                :input-id="fieldId(field)"
                :aria-labelledby="labelId(field)"
                :invalid="!!fieldError(field)"
                :pt="{ input: { 'aria-describedby': describedBy(field) } }"
                :disabled="isFieldDisabled(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />
              <label :id="labelId(field)" :for="fieldId(field)" class="w-crud-form-switch-label">
                {{ field.switchLabel || field.label }}
              </label>
              <small v-if="field.hint" :id="hintId(field)" class="w-crud-form-hint">
                {{ field.hint }}
              </small>
              <small
                v-if="fieldErrors[field.field]"
                :id="errorId(field)"
                class="w-crud-form-error"
                role="alert"
              >
                {{ fieldErrors[field.field] }}
              </small>
            </div>

            <!-- Color -->
            <div
              v-else-if="field.type === 'color'"
              :class="fieldSpanClass(field, group)"
              :style="fieldSpanStyle(field, group)"
            >
              <label :id="labelId(field)" :for="fieldId(field)" class="w-crud-form-label">
                {{ field.label }}
                <span v-if="field.required" class="w-crud-form-required" aria-hidden="true">
                  *
                </span>
              </label>
              <div class="w-crud-form-color-row">
                <ColorPicker
                  :model-value="getColorPickerValue(field)"
                  :input-id="`${fieldId(field)}-picker`"
                  :pt="{ preview: { 'aria-label': `${field.label} (seletor de cor)` } }"
                  :disabled="isFieldDisabled(field)"
                  @update:model-value="onColorChange(field, $event as string)"
                />
                <InputText
                  v-bind="inputAttrs(field)"
                  :model-value="formData[field.field] as string"
                  class="w-crud-form-color-input"
                  maxlength="7"
                  placeholder="#000000"
                  :disabled="isFieldDisabled(field)"
                  :invalid="!!fieldError(field)"
                  @update:model-value="(val) => emit('update:field', field.field, val)"
                />
              </div>
              <small v-if="field.hint" :id="hintId(field)" class="w-crud-form-hint">
                {{ field.hint }}
              </small>
              <small
                v-if="fieldErrors[field.field]"
                :id="errorId(field)"
                class="w-crud-form-error"
                role="alert"
              >
                {{ fieldErrors[field.field] }}
              </small>
            </div>

            <!-- Image -->
            <div
              v-else-if="field.type === 'image'"
              :class="fieldSpanClass(field, group)"
              :style="fieldSpanStyle(field, group)"
            >
              <label :id="labelId(field)" class="w-crud-form-label">
                {{ field.label }}
              </label>
              <div role="group" v-bind="groupAttrs(field)">
                <slot :name="`image-${field.field}`" :field="field" :form-data="formData">
                  <WImageCropper
                    :model-value="formData[field.field] as File | string | null"
                    :accept="field.accept || 'image/*'"
                    @update:model-value="(file) => emit('update:field', field.field, file)"
                    @error="(msg) => onImageError(field, msg)"
                  />
                </slot>
              </div>
              <small v-if="field.hint" :id="hintId(field)" class="w-crud-form-hint">
                {{ field.hint }}
              </small>
              <small
                v-if="fieldErrors[field.field]"
                :id="errorId(field)"
                class="w-crud-form-error"
                role="alert"
              >
                {{ fieldErrors[field.field] }}
              </small>
            </div>

            <!-- Transfer (dual list) -->
            <div
              v-else-if="field.type === 'transfer'"
              :class="fieldSpanClass(field, group)"
              :style="fieldSpanStyle(field, group)"
            >
              <label :id="labelId(field)" class="w-crud-form-label">
                {{ field.label }}
                <span v-if="field.required" class="w-crud-form-required" aria-hidden="true">
                  *
                </span>
              </label>
              <div role="group" v-bind="groupAttrs(field)">
                <WTransferList
                  :source="(unwrapRef(field.options) as any[]) || []"
                  :selected="(formData[field.field] as any[]) || []"
                  :track-by="field.optionValue || 'id'"
                  :option-label="field.optionLabel || 'nome'"
                  :search-fields="field.searchFields"
                  :list-height="field.listHeight"
                  :disabled="isFieldDisabled(field)"
                  @update:selected="(val) => emit('update:field', field.field, val)"
                />
              </div>
              <small v-if="field.hint" :id="hintId(field)" class="w-crud-form-hint">
                {{ field.hint }}
              </small>
              <small
                v-if="fieldErrors[field.field]"
                :id="errorId(field)"
                class="w-crud-form-error"
                role="alert"
              >
                {{ fieldErrors[field.field] }}
              </small>
            </div>

            <!-- All other types -->
            <div
              v-else
              v-focus-marker="shouldAutofocus(field)"
              :class="fieldSpanClass(field, group)"
              :style="fieldSpanStyle(field, group)"
            >
              <label :id="labelId(field)" :for="fieldId(field)" class="w-crud-form-label">
                {{ field.label }}
                <span v-if="field.required" class="w-crud-form-required" aria-hidden="true">
                  *
                </span>
                <i
                  v-if="cepLoading[field.field]"
                  class="pi pi-spin pi-spinner w-crud-form-cep-spinner"
                  aria-hidden="true"
                />
              </label>

              <!-- Text with mask (maska) -->
              <InputText
                v-if="(!field.type || field.type === 'text') && field.mask"
                v-maska="{ mask: convertMask(field.mask) }"
                v-bind="textInputAttrs(field)"
                :model-value="formData[field.field] as string"
                fluid
                :autofocus="shouldAutofocus(field) || undefined"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Text -->
              <InputText
                v-else-if="!field.type || field.type === 'text'"
                v-bind="textInputAttrs(field)"
                :model-value="formData[field.field] as string"
                fluid
                :autofocus="shouldAutofocus(field) || undefined"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Email -->
              <InputText
                v-else-if="field.type === 'email'"
                v-bind="textInputAttrs(field)"
                :model-value="formData[field.field] as string"
                type="email"
                fluid
                :autofocus="shouldAutofocus(field) || undefined"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Password -->
              <Password
                v-else-if="field.type === 'password'"
                :model-value="formData[field.field] as string"
                :input-id="fieldId(field)"
                :input-props="{ ...ariaAttrs(field), ...textAttrs(field) }"
                fluid
                toggle-mask
                :feedback="field.feedback !== false"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Number -->
              <InputNumber
                v-else-if="field.type === 'number'"
                :model-value="formData[field.field] as number"
                :input-id="fieldId(field)"
                :pt="{ pcInputText: { root: ariaAttrs(field) } }"
                fluid
                locale="pt-BR"
                :min="field.min"
                :max="field.max"
                :min-fraction-digits="field.minFractionDigits"
                :max-fraction-digits="field.maxFractionDigits"
                :use-grouping="field.useGrouping !== false"
                :suffix="field.suffix"
                :prefix="field.prefix"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Currency (fill-from-right, calculator style) -->
              <WMoneyInput
                v-else-if="field.type === 'currency' && field.fillFromRight"
                :model-value="formData[field.field] as number | null"
                :input-id="fieldId(field)"
                :input-attrs="ariaAttrs(field)"
                :decimals="field.decimals ?? 2"
                :min="field.min"
                :max="field.max"
                currency
                :prefix="field.prefix"
                :suffix="field.suffix"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Currency -->
              <InputNumber
                v-else-if="field.type === 'currency'"
                :model-value="formData[field.field] as number"
                :input-id="fieldId(field)"
                :pt="{ pcInputText: { root: ariaAttrs(field) } }"
                fluid
                mode="currency"
                currency="BRL"
                locale="pt-BR"
                :min="field.min"
                :max="field.max"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Select -->
              <!-- O foco do Select é um <span role="combobox">, que `for` não alcança:
                   o nome vem por `aria-labelledby`; o `label-id` faz o clique no
                   rótulo focar o campo (o PrimeVue procura `label[for]`). -->
              <Select
                v-else-if="field.type === 'select'"
                :model-value="formData[field.field]"
                :label-id="fieldId(field)"
                :aria-labelledby="labelId(field)"
                :pt="{ label: ariaAttrs(field) }"
                fluid
                :options="unwrapRef(field.options) as any[]"
                :option-label="field.optionLabel || 'label'"
                :option-value="field.optionValue || 'value'"
                option-disabled="disabled"
                :show-clear="field.showClear !== false"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              >
                <!-- Duas linhas (mesmo desenho da sugestão da FK): o rótulo e o que decide
                     a escolha ou o motivo do bloqueio. -->
                <template #option="{ option }">
                  <span class="w-fk-option">
                    <span class="w-fk-option__label">{{ optionLabelOf(field, option) }}</span>
                    <span v-if="optionDescriptionOf(field, option)" class="w-fk-option__desc">
                      {{ optionDescriptionOf(field, option) }}
                    </span>
                  </span>
                </template>
              </Select>

              <!-- AutoComplete (options locais) -->
              <AutoComplete
                v-else-if="field.type === 'autocomplete'"
                :model-value="getAutocompleteValue(field)"
                :input-id="fieldId(field)"
                :pt="{ pcInputText: { root: ariaAttrs(field) } }"
                fluid
                :suggestions="getFilteredSuggestions(field) as any[]"
                :option-label="field.optionLabel || 'label'"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @complete="onAutocompleteSearch(field, $event)"
                @item-select="onAutocompleteSelect(field, $event)"
                @clear="emit('update:field', field.field, null)"
              />

              <!-- FK (busca na API) -->
              <WAutoCompleteFK
                v-else-if="field.type === 'fk'"
                :model-value="formData[field.field] as any"
                :input-id="fieldId(field)"
                :input-attrs="ariaAttrs(field)"
                :autofocus="shouldAutofocus(field) || undefined"
                :endpoint="field.endpoint!"
                :endpoint-params="resolveEndpointParams(field)"
                :drilldown="resolveDrilldown(field)"
                :blocked-placeholder="field.blockedPlaceholder"
                :option-label="field.optionLabel || 'nome'"
                :option-description="field.optionDescription"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :show-clear="field.showClear !== false"
                :dialog-header="field.label"
                :crud-fields="field.crudFields"
                :crud-columns="field.crudColumns"
                :crud="field.crud"
                :sub-rows="subRowsFetchDe(field)"
                :dialog-width="field.dialogWidth"
                :can-create="field.canCreate"
                :can-edit="field.canEdit"
                :can-delete="field.canDelete"
                :auto-select-single="field.autoSelectSingle"
                @update:model-value="(val, auto) => emit('update:field', field.field, val, auto)"
              >
                <!-- Conteúdo da tela abaixo dos campos do cadastro embutido (ex.: o mapa do
                     ponto). Só é declarado quando a tela traz o slot. -->
                <template v-if="slots[`fk-after-fields-${field.field}`]" #after-fields="fkSlot: Record<string, unknown>">
                  <slot :name="`fk-after-fields-${field.field}`" v-bind="fkSlot" />
                </template>
              </WAutoCompleteFK>

              <!-- Date -->
              <WDatePicker
                v-else-if="field.type === 'date'"
                :model-value="formData[field.field] as Date | string | null"
                :input-id="fieldId(field)"
                :input-attrs="ariaAttrs(field)"
                value-format="date"
                :autonow="field.autonow"
                :min-date="field.minDate"
                :max-date="field.maxDate"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Datetime -->
              <WDatePicker
                v-else-if="field.type === 'datetime'"
                :model-value="formData[field.field] as Date | string | null"
                :input-id="fieldId(field)"
                :input-attrs="ariaAttrs(field)"
                value-format="date"
                show-time
                :autonow="field.autonow"
                :min-date="field.minDate"
                :max-date="field.maxDate"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- CPF/CNPJ -->
              <InputText
                v-else-if="field.type === 'cpf_cnpj'"
                v-bind="inputAttrs(field)"
                :model-value="displayCpfCnpj(formData[field.field])"
                fluid
                maxlength="18"
                :placeholder="field.placeholder || '000.000.000-00'"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @input="onCpfCnpjInput(field.field, $event)"
                @blur="validateField(field)"
              />

              <!-- Mask (maska) -->
              <InputText
                v-else-if="field.type === 'mask'"
                v-maska="{ mask: convertMask(field.mask) }"
                v-bind="inputAttrs(field)"
                :model-value="formData[field.field] as string"
                fluid
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
                @blur="validateField(field)"
              />

              <!-- CEP -->
              <InputText
                v-else-if="field.type === 'cep'"
                v-maska="{ mask: '#####-###' }"
                v-bind="inputAttrs(field)"
                :model-value="formData[field.field] as string"
                fluid
                :placeholder="field.placeholder || '00000-000'"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @input="onCepInput(field, $event)"
              />

              <!-- Textarea -->
              <Textarea
                v-else-if="field.type === 'textarea'"
                v-bind="textInputAttrs(field)"
                :model-value="formData[field.field] as string"
                fluid
                :autofocus="shouldAutofocus(field) || undefined"
                :rows="field.rows || 3"
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <!-- Segmented (escolha única, 2-3 opções curtas, num trilho) -->
              <div
                v-else-if="field.type === 'segmented'"
                class="w-segmented"
                role="group"
                v-bind="groupAttrs(field)"
              >
                <button
                  v-for="option in fieldOptions(field)"
                  :key="String(optionValueOf(field, option))"
                  type="button"
                  class="w-segmented__option"
                  :class="{ 'w-segmented__option--on': isOptionSelected(field, option) }"
                  :aria-pressed="isOptionSelected(field, option)"
                  :disabled="isFieldDisabled(field)"
                  @click="pickOption(field, option)"
                >
                  {{ optionLabelOf(field, option) }}
                </button>
              </div>

              <!-- Choice (escolha em chips, N opções; `multiple` para várias) -->
              <div
                v-else-if="field.type === 'choice'"
                class="w-choice"
                role="group"
                v-bind="groupAttrs(field)"
              >
                <button
                  v-for="option in fieldOptions(field)"
                  :key="String(optionValueOf(field, option))"
                  type="button"
                  class="w-choice__option"
                  :class="{
                    'w-choice__option--on': isOptionSelected(field, option),
                    'w-choice__option--desc': !!optionDescriptionOf(field, option),
                  }"
                  :aria-pressed="isOptionSelected(field, option)"
                  :disabled="isFieldDisabled(field) || isOptionDisabled(option)"
                  @click="pickOption(field, option)"
                >
                  <i
                    v-if="isOptionSelected(field, option) && field.choiceIcon !== ''"
                    :class="field.choiceIcon || 'pi pi-check-circle'"
                    aria-hidden="true"
                  />
                  <span v-if="optionDescriptionOf(field, option)" class="w-fk-option">
                    <span class="w-fk-option__label">{{ optionLabelOf(field, option) }}</span>
                    <span class="w-fk-option__desc">{{ optionDescriptionOf(field, option) }}</span>
                  </span>
                  <template v-else>{{ optionLabelOf(field, option) }}</template>
                </button>
              </div>

              <!-- Chips (valor múltiplo removível + gatilho + resumo) -->
              <div
                v-else-if="field.type === 'chips'"
                class="w-chips"
                role="group"
                v-bind="groupAttrs(field)"
              >
                <span
                  v-for="(chip, chipIndex) in chipEntries(field)"
                  :key="chip.key"
                  class="w-chips__chip"
                >
                  {{ chip.label }}
                  <button
                    type="button"
                    class="w-chips__remove"
                    :title="field.chipsRemoveLabel || 'Remover'"
                    :aria-label="`${field.chipsRemoveLabel || 'Remover'} ${chip.label}`"
                    :disabled="isFieldDisabled(field)"
                    @click="removeChip(field, chipIndex)"
                  >
                    <i class="pi pi-times" aria-hidden="true" />
                  </button>
                </span>

                <span
                  v-if="!chipEntries(field).length && field.chipsEmptyLabel"
                  class="w-chips__empty"
                >
                  {{ field.chipsEmptyLabel }}
                </span>

                <slot
                  :name="`chips-trigger-${field.field}`"
                  :field="field"
                  :form-data="formData"
                  :disabled="isFieldDisabled(field)"
                  :set-form-field="(f: string, v: unknown) => emit('update:field', f, v)"
                />

                <!-- `data-kbd-hold` só com texto: Enter adiciona (a navegação por teclado do
                     form segura o foco); vazio, Enter pula pro próximo campo como em qualquer
                     input — mesmo desenho da FK com texto novo. -->
                <input
                  v-if="chipsHasInput(field)"
                  v-model="chipDraft[field.field]"
                  type="text"
                  class="w-chips__input"
                  :placeholder="field.chipsPlaceholder || 'Digite e pressione Enter'"
                  :disabled="isFieldDisabled(field)"
                  :aria-label="`Adicionar a ${field.label}`"
                  :data-kbd-hold="(chipDraft[field.field] ?? '').trim() ? '' : undefined"
                  @keydown.enter.prevent="addChipFromDraft(field)"
                  @keydown.backspace="removeLastChipIfEmpty(field, $event)"
                />

                <span class="w-chips__summary">
                  <slot
                    :name="`chips-summary-${field.field}`"
                    :field="field"
                    :form-data="formData"
                    :items="chipEntries(field)"
                  />
                </span>
              </div>

              <!-- `type` que a suíte não conhece (ex.: 'boolean', que é tipo de coluna):
                   antes rendia só o rótulo, sem controle e sem aviso. Cai no texto e
                   avisa em dev para o erro de configuração aparecer. -->
              <InputText
                v-else
                v-bind="inputAttrs(field)"
                :model-value="formData[field.field] as string"
                fluid
                :placeholder="field.placeholder"
                :disabled="isFieldDisabled(field)"
                :invalid="!!fieldError(field)"
                @vue:mounted="warnUnknownType(field)"
                @update:model-value="(val) => emit('update:field', field.field, val)"
              />

              <small v-if="field.hint" :id="hintId(field)" class="w-crud-form-hint">
                {{ field.hint }}
              </small>
              <small v-if="showsCounter(field)" class="w-crud-form-counter">
                {{ charCount(field) }}/{{ field.maxLength }}
              </small>
              <small
                v-if="cepError[field.field]"
                :id="errorId(field)"
                class="w-crud-form-cep-error"
                role="alert"
              >
                {{ cepError[field.field] }}
              </small>
              <small
                v-else-if="fieldErrors[field.field]"
                :id="errorId(field)"
                class="w-crud-form-error"
                role="alert"
              >
                {{ fieldErrors[field.field] }}
              </small>
            </div>
          </slot>
          <!-- O campo de slot engole o erro do fallback: mostra aqui, em linha inteira. -->
          <small
            v-if="slots[`field-${field.field}`] && fieldError(field)"
            :id="errorId(field)"
            class="w-crud-form-error w-crud-form-error--slot"
            role="alert"
          >
            {{ fieldError(field) }}
          </small>
        </template>
      </div>
    </div>
  </div>
</template>
