<script lang="ts">
// Por rota, quantos WCrudView sem prefixo de URL estão montados (aviso em dev).
const unprefixedOnPath = new Map<string, number>()
</script>

<script setup lang="ts">
import {
  ref,
  reactive,
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  watch,
  useSlots,
  getCurrentInstance,
} from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import WButton from '@/components/ui/WButton.vue'
import { warnOnce } from '@/utils/warnOnce'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import WPopover from '@/components/ui/WPopover.vue'
import Checkbox from 'primevue/checkbox'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Paginator from 'primevue/paginator'
import WMenu from '@/components/ui/WMenu.vue'
import Dialog from 'primevue/dialog'
import Drawer from 'primevue/drawer'
import Tag from 'primevue/tag'
import { useTabHost } from '@/types/routeTabs'
import { useCardFit } from '@/composables/useCardFit'
import { useBreakpoint } from '@/composables/useBreakpoint'
import { useUrlState } from '@/composables/useUrlState'
import { useAppConfirm } from '@/composables/useAppConfirm'
import { useDelayedLoading } from '@/composables/useDelayedLoading'
import { useLoaderConfig } from '@/composables/useLoaderConfig'
import WSkeleton from '@/components/ui/WSkeleton.vue'
import WLoader from '@/components/ui/WLoader.vue'
import WCrudColumnRenderer from './WCrudColumnRenderer.vue'
import WCrudFormDialog from './WCrudFormDialog.vue'
import WCrudFilters from '@/internal/WCrudFilters.vue'
import type { CrudGroupScope } from '@/types/crudGroup'
import type { CrudManagerReturn } from '@/types/manager'
import type { RowAction } from '@/types/action'
import type { ColumnDef } from '@/types/column'
import type { FieldDef } from '@/types/field'
import type { KpiItem } from '@/types/kpi'
import type { MenuItem } from 'primevue/menuitem'
import type { Slots } from 'vue'
import { useFormatters } from '@/composables/useFormatters'
import { toCsv, downloadCsv } from '@/utils/csv'

// Dentro da navegação por abas, o dialog pendura no pane da própria aba
// (some e volta com ela, intacto); fora de abas, o body de sempre.
const tabHost = useTabHost()

const props = withDefaults(
  defineProps<{
    // WCrudView é agnóstico ao tipo do registro (trata linhas como Record<string, unknown>
    // internamente); a prop aceita o CrudManagerReturn de qualquer T do consumidor.
    // TODO(tipagem): tornar o componente genérico <T> e tipar selectedRow/eventos.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    crud: CrudManagerReturn<any>
    title: string
    subtitle?: string
    showSearch?: boolean
    showHeader?: boolean
    /** Esconde a contagem total do filtro que acompanha o título ("32 registros").
     *  Com `showHeader: false` a contagem vai para a toolbar. */
    hideCount?: boolean
    dialogWidth?: string
    /** Contêiner do formulário: `'dialog'` (modal, padrão) ou `'drawer'` (gaveta à
     *  direita). Default: `formContainer` da config do useCrudManager. */
    formContainer?: 'dialog' | 'drawer'
    /** Nº de colunas do grid do form dialog (default: `formColumns` da config
     *  do useCrudManager, senão 2). */
    formColumns?: number
    /** Largura da coluna do slot `#aside` do form dialog (track do grid: `'24rem'`,
     *  `'2fr'`…). Default: metade do dialog. Só vale com o slot preenchido. */
    asideWidth?: string
    autoInit?: boolean
    showKpi?: boolean
    kpiIcon?: string
    kpiLabel?: string
    extraKpis?: KpiItem[]
    expandable?: boolean
    viewToggle?: boolean
    defaultView?: 'table' | 'cards'
    /** Quantas colunas visíveis entram no card (a primeira é o título). Sem valor, todas. */
    cardFields?: number
    /**
     * Quando a largura FORÇA os cards. `auto` (default) segue a largura da área da
     * listagem (não da janela): cards abaixo de 840px, e o alternador some; acima,
     * tabela — que rola na horizontal se as colunas não couberem. `fit` é para a
     * lista embutida (painel lateral, gaveta): card só quando as colunas não cabem
     * na área — o piso da tabela —, sem a régua de 840. `never` nunca força;
     * `always` é sempre card, sem alternador. A escolha do usuário (`defaultView`,
     * alternador, `persistState`) vale só quando nada força. Lido na montagem:
     * trocar entre `auto` e `fit` depois de montado não é suportado.
     */
    cardMode?: 'auto' | 'never' | 'always' | 'fit'
    /** Linhas compostas (opt-in): linha de duas alturas pelo token de densidade, sem réguas
     *  verticais, cabeçalho leve e fixo; nos cards a coluna `identity` vira o título. */
    composed?: boolean
    /** Cards "sem moldura": remove o chrome padrão do card (borda/sombra/padding/
     *  seleção) para o slot `#card` desenhar o card inteiro (ex.: um card de design
     *  próprio). O wrapper vira só a célula do grid. */
    cardBare?: boolean
    actionRail?: boolean
    /** No celular (`useBreakpoint().isCelular`) o trilho de ações sai da lateral e vira um
     *  botão ⋮ ao lado da busca, que abre as mesmas ações num menu; a busca ocupa a largura
     *  do card. `auto` (default) faz isso só no celular; `never` mantém o trilho sempre. */
    railMenu?: 'auto' | 'never'
    /** No celular (`useBreakpoint().isCelular`) os filtros (declarativos, `toolbar-filters` e
     *  "Limpar filtros") saem da toolbar e vão para um botão "Filtros" ao lado da busca, com o
     *  nº de filtros ativos, que abre um drawer por baixo. `auto` (default) faz isso só no
     *  celular e só quando há filtro; `never` mantém os filtros na toolbar sempre. */
    filtersDrawer?: 'auto' | 'never'
    contextMenu?: boolean
    showPrint?: boolean
    exportCsv?: boolean
    csvFilename?: string
    csvScope?: 'all' | 'page'
    csvPageSize?: number
    /** Chave de persistência do estado de coluna (visibilidade) em localStorage.
     *  Opt-in: quando definida, exibe o seletor de colunas e persiste o que foi ocultado. */
    persistState?: string
    /** Guarda o estado da lista na query da URL (`router.replace`, nunca push): sobrevive ao F5
     *  e às abas de rota. LIGADO por padrão; `false` desliga — obrigatório em lista embutida
     *  (diálogo, aba de detalhe), que não pode escrever na URL da página. `true` ou prefixo (`string`, p.ex. `'orc'` → `orc_page`) para duas
     *  listas na mesma tela. Chaves: `search`, `page`, `sort` (`campo` / `-campo`), `f_<param>`
     *  (filtro de coluna; lista em CSV), `id` (linha selecionada, só com `v-model:selected-row`),
     *  `novo=1` (formulário de criar/duplicar aberto) e `abrir=<pk>` (editar/ver aberto; o F5 e o
     *  link reabrem buscando o registro pelo id).
     *  Valor padrão fica fora da URL. Filtros só os declarados em `ColumnDef.filter`; os de
     *  `toolbar-filters` e os não serializáveis (objeto, data) ficam fora. Restaura antes do
     *  primeiro fetch (uma só chamada). Com `persistState`, a URL ganha quando traz busca ou
     *  filtro; senão vale o localStorage. Exige `vue-router`; sem ele ignora (avisa em dev só se a prop foi passada). */
    urlState?: boolean | string
    /** Agrupa as linhas sob cabeçalhos recolhíveis, na tabela e nos cards: nome do campo ou
     *  função que dá a chave do grupo. Os grupos seguem a ordem da primeira aparição em
     *  `crud.items`; para ordenar, use `transformItems` ou a ordenação da API. A lista é lazy:
     *  agrupa o que veio na página, então um grupo pode continuar na página seguinte. */
    groupBy?: string | ((item: Record<string, unknown>) => string)
    /** Rótulo do grupo; default a própria chave ("Sem grupo" quando vazia). */
    groupLabel?: (groupKey: string, items: Record<string, unknown>[]) => string
    /** Carregamento suave: esqueleto só depois de `loadingDelay` ms, no lugar do spinner seco.
     *  `false` volta ao loading imediato do DataTable / spinner dos cards. */
    skeleton?: boolean
    /** Atraso (ms) antes de o esqueleto aparecer. */
    loadingDelay?: number
  }>(),
  {
    showSearch: true,
    showHeader: true,
    hideCount: false,
    dialogWidth: '480px',
    autoInit: true,
    showKpi: false,
    kpiIcon: 'pi pi-list',
    kpiLabel: 'Total de Registros',
    extraKpis: () => [],
    expandable: false,
    viewToggle: true,
    defaultView: 'table',
    cardFields: undefined,
    cardMode: 'auto',
    composed: false,
    actionRail: true,
    railMenu: 'auto',
    filtersDrawer: 'auto',
    contextMenu: true,
    showPrint: false,
    exportCsv: true,
    csvFilename: 'export.csv',
    csvScope: 'all',
    csvPageSize: 200,
    groupBy: undefined,
    groupLabel: undefined,
    skeleton: true,
    urlState: true,
    loadingDelay: 150,
  },
)

const emit = defineEmits<{
  'row-expand': [data: unknown]
  'row-collapse': [data: unknown]
  print: [data: Record<string, unknown>]
  /** Clique simples (ou Enter, na tabela) numa linha/card, fora de botão, link,
   *  campo, checkbox de seleção, menu ou célula em edição. */
  'row-click': [data: Record<string, unknown>]
}>()

const slots: Slots = useSlots()
const { formatNumber } = useFormatters()
// Loader de marca (opt-in): quando o app configurou, ele troca o esqueleto e o spinner da máscara,
// e `delay`/`minDuration` passam a ser os dele.
const loader = useLoaderConfig()
const { showSkeleton } = useDelayedLoading(() => props.crud.loading.value, {
  delay: () => loader?.delay ?? props.loadingDelay,
  minDuration: () => loader?.minDuration ?? 0,
})

const expandedRows = ref({})

// --- Display mode (table / cards) ---

// Persistência do modo de visualização (opt-in via `persistState`): a escolha do
// usuário fica em localStorage sob a MESMA chave base do grid (rota + grid, provida
// pelo consumidor). Lida no `onMounted` (junto do resto do estado): o servidor e o
// primeiro render do cliente saem com `defaultView` (por padrão 'table' = linha).
function viewKey(): string | null {
  return props.persistState ? `wcrud:view:${props.persistState}` : null
}
// Storage ausente ou bloqueado (SSR, modo privado, cota): a preferência só não persiste.
function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function storageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* sem storage — não persiste */
  }
}
function loadView(): 'table' | 'cards' {
  const key = viewKey()
  if (key) {
    const stored = storageGet(key)
    if (stored === 'table' || stored === 'cards') return stored
  }
  return props.defaultView
}
const displayMode = ref<'table' | 'cards'>(props.defaultView)

// Área da listagem abaixo de 840px: cada linha vira card — título em destaque, o
// resto como rótulo/valor — e o alternador some, porque nessa largura não existe
// escolha a fazer. A régua é a largura da ÁREA (`useCardFit`, a mesma do
// `WEditableTable`), não a da janela: com a barra lateral do app a janela passa de
// 840 com a área ainda abaixo. A preferência guardada NÃO é sobrescrita: ela volta
// intacta quando a área cresce de novo.
// Em `auto`, sem sonda: o piso da tabela NÃO força card — acima de 840 é sempre
// tabela, que rola na horizontal abaixo do piso (`tableStyle`). Em `fit` (lista
// embutida num painel estreito) é o contrário: sonda com a largura do piso e
// régua 0 — card só quando as colunas não cabem, por menor que seja a área. O
// modo é lido uma vez: o composable observa a sonda só na montagem.
const conteudo = ref<HTMLElement | null>(null)
const sonda = ref<HTMLElement | null>(null)
const ajusteAoPiso = props.cardMode === 'fit'
const { estreito } = useCardFit(conteudo, sonda, ajusteAoPiso ? { regua: 0 } : {})
const cardForcado = computed(
  () =>
    props.cardMode === 'always' ||
    ((props.cardMode === 'auto' || props.cardMode === 'fit') && estreito.value),
)
const effectiveView = computed<'table' | 'cards'>(() =>
  cardForcado.value ? 'cards' : displayMode.value,
)
const canToggleView = computed(() => props.viewToggle && !cardForcado.value)

function isView(mode: 'table' | 'cards'): boolean {
  return effectiveView.value === mode
}
function setView(mode: 'table' | 'cards'): void {
  displayMode.value = mode
  const key = viewKey()
  if (key) storageSet(key, mode)
}
// Sem total ainda, o paginador do PrimeVue volta para a página 1 quando `first` passa do total:
// segura em 0 até a primeira carga, para a página restaurada (urlState) não ser perdida.
const paginatorFirst = computed(() =>
  props.crud.pagination.rows
    ? (props.crud.pagination.page - 1) * props.crud.pagination.pageSize
    : 0,
)

// --- Columns ---

// Estado de coluna (opt-in via persistState): visibilidade persistida em localStorage.
const columnState = reactive<{ hidden: string[] }>({ hidden: [] })
const chooser = ref<InstanceType<typeof WPopover> | null>(null)
function colStateKey(): string | null {
  return props.persistState ? `wcrud:cols:${props.persistState}` : null
}
function loadColumnState() {
  const key = colStateKey()
  if (!key) return
  try {
    const parsed = JSON.parse(storageGet(key) || '{}')
    if (Array.isArray(parsed.hidden)) columnState.hidden = parsed.hidden
  } catch {
    /* estado inválido — ignora */
  }
}
function saveColumnState() {
  const key = colStateKey()
  if (key) storageSet(key, JSON.stringify({ hidden: columnState.hidden }))
}

// Estado de FILTROS (opt-in via persistState): filtros de coluna + busca ficam em
// localStorage sob a mesma chave base do grid (rota + grid). Restaurados ANTES do
// primeiro fetch, então o F5 mantém os últimos filtros aplicados.
function filtersKey(): string | null {
  return props.persistState ? `wcrud:filters:${props.persistState}` : null
}
function loadFilters() {
  const key = filtersKey()
  if (!key) return
  try {
    const parsed = JSON.parse(storageGet(key) || '{}')
    if (parsed && typeof parsed.columnFilters === 'object' && parsed.columnFilters) {
      for (const [k, v] of Object.entries(parsed.columnFilters)) {
        if (v !== null && v !== undefined && v !== '') props.crud.columnFilters[k] = v
      }
    }
    if (typeof parsed.search === 'string' && parsed.search) {
      props.crud.search.value = parsed.search
    }
  } catch {
    /* estado inválido — ignora */
  }
}
function saveFilters() {
  const key = filtersKey()
  if (!key) return
  storageSet(
    key,
    JSON.stringify({
      columnFilters: { ...props.crud.columnFilters },
      search: props.crud.search.value,
    }),
  )
}
watch(props.crud.columnFilters, saveFilters, { deep: true })
watch(props.crud.search, saveFilters)
// Colunas base (respeita visible:false do consumidor) — fonte do seletor de colunas.
const baseColumns = computed(() => props.crud.config.columns.filter((c) => c.visible !== false))
function toggleColumn(field: string, visible: boolean) {
  columnState.hidden = visible
    ? columnState.hidden.filter((f) => f !== field)
    : [...new Set([...columnState.hidden, field])]
  saveColumnState()
}

const visibleColumns = computed(() =>
  props.crud.config.columns
    .filter((c) => c.visible !== false && !columnState.hidden.includes(c.field))
    .map((c) => {
      if (c.type === 'number' && !c.align) return { ...c, align: 'right' as const }
      if (c.type === 'currency' && !c.align) return { ...c, align: 'right' as const }
      return c
    }),
)

// `w-col-*` é quem alinha (definida no CSS da suíte); `text-*` fica junto só
// para quem já sobrescreve essas classes no app — a lib nunca as definiu.
function colAlignClass(col: { align?: string }) {
  if (col.align === 'right') return 'w-col-right text-right'
  if (col.align === 'center') return 'w-col-center text-center'
  return undefined
}

// Título do card: a coluna `card: 'title'` (qualquer modo); senão, no composto, a `identity`
// onde estiver; senão a 1ª coluna visível. A que vira título sai do corpo.
const cardColumns = computed(() => {
  const cols = visibleColumns.value.slice(0, props.cardFields)
  const title =
    visibleColumns.value.find((c) => c.card === 'title') ??
    (props.composed ? visibleColumns.value.find((c) => c.type === 'identity') : undefined)
  return title ? [title, ...cols.filter((c) => c !== title)].slice(0, props.cardFields) : cols
})

// --- Row Actions ---

const defaultActions = computed<RowAction[]>(() => {
  const actions: RowAction[] = []
  if (props.crud.config.canEdit !== false) {
    actions.push({ action: 'edit', icon: 'pi pi-pencil', tooltip: 'Editar' })
  }
  if (props.crud.config.canCreate !== false) {
    actions.push({
      action: 'duplicate',
      icon: 'pi pi-copy',
      tooltip: 'Duplicar',
    })
  }
  if (props.crud.config.canDelete !== false) {
    actions.push({
      action: 'delete',
      icon: 'pi pi-trash',
      tooltip: 'Excluir',
      severity: 'danger',
    })
  }
  return actions
})

const effectiveRowActions = computed<RowAction[]>(
  () => props.crud.config.rowActions ?? defaultActions.value,
)

// Cor de status nunca é cor de botão: `success|warn|info|contrast` caem em `ghost`/`primary`.
const SEVERIDADES_DE_STATUS = ['success', 'warn', 'info', 'contrast']
watch(
  [effectiveRowActions, () => props.crud.config.bulkActions],
  ([rows, bulks]) => {
    for (const a of [...rows, ...(bulks ?? [])]) {
      if (a.severity && SEVERIDADES_DE_STATUS.includes(a.severity)) {
        warnOnce(
          `crud-action:${a.action}`,
          `[WCrudView] a ação "${a.action}" usa severity "${a.severity}": cor de status não é cor de botão e foi ignorada (só "danger" muda o botão).`,
        )
      }
    }
  },
  { immediate: true },
)

const hasActions = computed(
  () => effectiveRowActions.value.length > 0 || Boolean(slots['row-actions']),
)

/** Largura da coluna de ações: um botão de 2.5rem por ação (e um pelo slot). */
const actionsWidth = computed(
  () => `${(effectiveRowActions.value.length + (slots['row-actions'] ? 1 : 0)) * 2.5 + 1}rem`,
)

/** Nome acessível do botão só-ícone: tooltip da action, senão o identificador. */
function actionLabel(action: RowAction): string {
  return action.tooltip ?? action.action
}

/** Na linha: desabilitada com motivo, o motivo vira o nome e a dica ("Você não pode…"). */
function actionHint(action: RowAction, data: Record<string, unknown> | null): string {
  const reason = data && isActionDisabled(action, data) ? action.disabledReason?.(data) : undefined
  return reason ? `${actionLabel(action)}: ${reason}` : actionLabel(action)
}

const csvLabel = computed(() =>
  props.csvScope === 'all' ? 'Exportar tudo (CSV)' : 'Exportar página (CSV)',
)

function handleRowAction(action: RowAction, data: Record<string, unknown>) {
  // Custom handler tem prioridade — permite sobrescrever ações nomeadas.
  if (action.handler) {
    action.handler(data)
    return
  }
  if (action.action === 'edit') {
    props.crud.openEditDialog(data)
  } else if (action.action === 'view') {
    props.crud.openViewDialog(data)
  } else if (action.action === 'duplicate') {
    props.crud.openDuplicateDialog(data)
  } else if (action.action === 'delete') {
    // Com slot `delete-message`, usa o diálogo próprio (permite conteúdo rico,
    // ex.: avisos por registro); senão, o confirm de serviço padrão.
    if (slots['delete-message']) {
      deleteTarget.value = data
      deleteDialogVisible.value = true
    } else {
      props.crud.confirmDelete(data)
    }
  }
}

// --- Diálogo de exclusão próprio (só quando há slot `delete-message`) ---
const deleteTarget = ref<Record<string, unknown> | null>(null)
const deleteDialogVisible = ref(false)
const deleting = ref(false)

async function onConfirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await props.crud.performDelete(deleteTarget.value)
    deleteDialogVisible.value = false
    deleteTarget.value = null
  } finally {
    deleting.value = false
  }
}

function isActionVisible(action: RowAction, data: Record<string, unknown>): boolean {
  if (action.visible) return action.visible(data)
  return true
}

function isActionDisabled(action: RowAction, data: Record<string, unknown>): boolean {
  if (action.disabled) return action.disabled(data)
  return false
}

// --- Contagem total (do filtro/busca atual) ---
// Sai do `rows` da resposta paginada; sem paginação (lista crua) cai no tamanho
// da lista. Vive junto do título (§ toolbar: título e contagem à esquerda) e
// anuncia a mudança ao filtrar por `aria-live`.

const totalCount = computed<number>(() => {
  const rows = props.crud.pagination.rows
  return typeof rows === 'number' && rows > 0 ? rows : props.crud.items.value.length
})

// Primeira carga (carregando e sem linhas): não existe total ainda, então nada de "0 registros".
const initialLoading = computed(() => props.crud.loading.value && !props.crud.items.value.length)

// Total saturado (a API contou só até um teto): `extras.count_aproximado` vira "10.000+".
const approxCount = computed(() => props.crud.extras.value.count_aproximado === true)
const totalText = computed(
  () => `${formatNumber(totalCount.value, 0)}${approxCount.value ? '+' : ''}`,
)

const countLabel = computed(() => {
  if (initialLoading.value) return '—'
  const n = totalCount.value
  return `${totalText.value} ${n === 1 && !approxCount.value ? 'registro' : 'registros'}`
})

const showCount = computed(() => !props.hideCount)

/** Paginador em pt-BR: "1–20 de 132" (ou "1–20 de 10.000+"). */
const pageReportTemplate = computed(() =>
  initialLoading.value
    ? '—'
    : `{first}–{last} de ${approxCount.value ? totalText.value : '{totalRecords}'}`,
)

// --- KPIs ---

const allKpis = computed<KpiItem[]>(() => {
  const kpis: KpiItem[] = []
  if (props.showKpi) {
    kpis.push({
      icon: props.kpiIcon,
      label: props.kpiLabel,
      value: formatNumber(props.crud.pagination.rows, 0),
    })
  }
  kpis.push(...props.extraKpis)
  return kpis
})

const canCreate = computed(() => props.crud.config.canCreate !== false)
// Trilho só com alguma ação: numa tela somente leitura ele seria uma pílula vazia.
const railVisible = computed(
  () =>
    props.actionRail &&
    (canCreate.value ||
      effectiveRowActions.value.length > 0 ||
      !!slots['rail-actions'] ||
      props.showPrint ||
      props.exportCsv),
)

// Celular: o trilho vira o botão ⋮ ao lado da busca — a coluna de 56px da lateral espremia
// os cards e a busca de largura fixa passava da borda.
const { isCelular } = useBreakpoint()
const railCollapsed = computed(
  () => railVisible.value && props.railMenu === 'auto' && isCelular.value,
)
const railMenuRef = ref<InstanceType<typeof WMenu> | null>(null)

// --- Selection (drives action rail + context menu) ---

// Exposta como `v-model:selectedRow` para o consumidor sincronizar a seleção de
// linha com outra visão do mesmo dado (ex.: mapa, gráfico). Sem o binding, o
// defineModel age como ref local e nada muda para quem já usa o componente.
const selectedRow = defineModel<Record<string, unknown> | null>('selectedRow', {
  default: null,
})

// Agrupamento — opt-in via `groupBy`. Guarda os recolhidos (e não os abertos) para grupo novo
// nascer aberto e o estado sobreviver à troca de página.
const collapsedGroups = defineModel<string[]>('collapsedGroups', {
  default: () => [],
})

function groupKeyOf(item: Record<string, unknown>): string {
  return typeof props.groupBy === 'function'
    ? props.groupBy(item)
    : String(item[props.groupBy as string] ?? '')
}

const groups = computed<CrudGroupScope[]>(() => {
  if (!props.groupBy) return []
  const map = new Map<string, Record<string, unknown>[]>()
  for (const item of props.crud.items.value as Record<string, unknown>[]) {
    const key = groupKeyOf(item)
    const list = map.get(key)
    if (list) list.push(item)
    else map.set(key, [item])
  }
  const collapsed = new Set(collapsedGroups.value)
  return [...map].map(([groupKey, items]) => ({
    groupKey,
    label: props.groupLabel?.(groupKey, items) ?? (groupKey || 'Sem grupo'),
    items,
    count: items.length,
    collapsed: collapsed.has(groupKey),
  }))
})

const isGrouped = computed(() => Boolean(props.groupBy))
// O tipo do PrimeVue pede `object` na função, mas o valor é só comparado entre as linhas.
const groupRowsBy = computed(() =>
  isGrouped.value ? (groupKeyOf as unknown as (field: unknown) => object) : undefined,
)
const groupByKey = computed(() => new Map(groups.value.map((group) => [group.groupKey, group])))
const groupOf = (item: Record<string, unknown>) => groupByKey.value.get(groupKeyOf(item))

/** A DataTable só junta linhas vizinhas: com grupos, as linhas de cada grupo ficam juntas. */
const displayItems = computed<Record<string, unknown>[]>(() =>
  isGrouped.value ? groups.value.flatMap((group) => group.items) : props.crud.items.value,
)

const expandedGroupKeys = computed(() =>
  groups.value.filter((group) => !group.collapsed).map((group) => group.groupKey),
)

/** A tabela informa os abertos da página; recolhidos de outras páginas continuam guardados. */
function onExpandedGroupsChange(expanded: unknown): void {
  const open = new Set((expanded as string[] | null) ?? [])
  const pageKeys = new Set(groups.value.map((group) => group.groupKey))
  collapsedGroups.value = [
    ...collapsedGroups.value.filter((key) => !pageKeys.has(key)),
    ...groups.value.filter((group) => !open.has(group.groupKey)).map((group) => group.groupKey),
  ]
}

function toggleGroup(groupKey: string): void {
  collapsedGroups.value = collapsedGroups.value.includes(groupKey)
    ? collapsedGroups.value.filter((key) => key !== groupKey)
    : [...collapsedGroups.value, groupKey]
}

function setAllGroupsCollapsed(collapsed: boolean): void {
  const pageKeys = groups.value.map((group) => group.groupKey)
  const others = collapsedGroups.value.filter((key) => !pageKeys.includes(key))
  collapsedGroups.value = collapsed ? [...others, ...pageKeys] : others
}

/** Cards: sem grupos, uma seção só e sem cabeçalho. `offset` mantém o `index` do slot `card`. */
const cardSections = computed(() => {
  if (!isGrouped.value) {
    return [{ group: null, items: displayItems.value, offset: 0 }]
  }
  let offset = 0
  return groups.value.map((group) => {
    const section = { group, items: group.items, offset }
    offset += group.count
    return section
  })
})

// Seleção múltipla — opt-in via config.selectionMode: 'multiple'.
const isMultiSelect = computed(() => props.crud.config.selectionMode === 'multiple')

// No card a caixa de seleção faz o papel da coluna de seleção da tabela.
const rowPk = (row: Record<string, unknown>) => row[props.crud.config.pk || 'id']
const isChecked = (row: Record<string, unknown>) =>
  props.crud.selectedItems.value.some((r) => rowPk(r) === rowPk(row))
function toggleChecked(row: Record<string, unknown>) {
  const atual = props.crud.selectedItems.value
  props.crud.selectedItems.value = isChecked(row)
    ? atual.filter((r) => rowPk(r) !== rowPk(row))
    : [...atual, row]
}

// O tipo do PrimeVue não expõe `$el`; só precisamos do elemento raiz para o scroll.
const tableRef = ref<{ $el?: HTMLElement } | null>(null)

/**
 * Rola a tabela até a linha cujo pk é `value` — o par do `v-model:selectedRow`
 * para o sentido "de fora para dentro" (selecionou no mapa/gráfico, a linha
 * aparece). Só alcança a página atual: linha em outra página não é buscada — é
 * do consumidor decidir o que fazer nesse caso (a lista é lazy). Com linhas de
 * expansão abertas o índice DOM diverge do índice do item; aí não rola. Linha em
 * grupo recolhido: abre o grupo antes de rolar.
 */
function scrollToRow(value: unknown): void {
  const pk = props.crud.config.pk || 'id'
  const target = displayItems.value.find((row) => row[pk] === value)
  if (!target) return
  const roll = () => {
    const visible = displayItems.value.filter((row) => !groupOf(row)?.collapsed)
    const root = tableRef.value?.$el as HTMLElement | undefined
    const rows = root?.querySelectorAll<HTMLElement>(
      'tbody > tr:not(.p-datatable-row-group-header)',
    )
    if (!rows || rows.length !== visible.length) return
    rows[visible.indexOf(target)]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
  const group = groupOf(target)
  if (group?.collapsed) {
    toggleGroup(group.groupKey)
    void nextTick(roll)
  } else {
    roll()
  }
}

defineExpose({ scrollToRow })

// Edição inline por célula — opt-in via config.editMode: 'cell'.
const isCellEdit = computed(() => props.crud.config.editMode === 'cell')
const formFieldMap = computed(() => new Map(props.crud.config.form.map((f) => [f.field, f])))
const INLINE_TYPES = ['text', 'email', 'number', 'currency']
function inlineField(field: string): FieldDef | undefined {
  const f = formFieldMap.value.get(field)
  return f && INLINE_TYPES.includes(f.type || 'text') ? f : undefined
}
function onCellEditComplete(e: {
  data: Record<string, unknown>
  field: string
  value?: unknown
  newValue: unknown
}) {
  if (e.newValue === (e.value ?? e.data[e.field])) return
  props.crud.updateField(e.data, e.field, e.newValue)
}

// Filtros declarativos de coluna.
const filterableColumns = computed<ColumnDef[]>(() =>
  props.crud.config.columns.filter((c) => c.filter),
)
function fParam(col: ColumnDef): string {
  return col.filter?.param || col.field
}
const filterTimers: Record<string, ReturnType<typeof setTimeout>> = {}
function onTextFilter(col: ColumnDef, value: string) {
  const param = fParam(col)
  if (filterTimers[param]) clearTimeout(filterTimers[param])
  filterTimers[param] = setTimeout(() => props.crud.setColumnFilter(param, value || null), 300)
}
// Celular: os filtros saem da toolbar (que não cabe em 390px) e vão para um drawer. O contador
// usa a mesma fonte do "Limpar filtros" (`crud.columnFilters`), que o `toolbar-filters` também
// alimenta via `crud.setColumnFilter`.
const filtersCollapsed = computed(
  () =>
    props.filtersDrawer === 'auto' &&
    isCelular.value &&
    (filterableColumns.value.length > 0 || !!slots['toolbar-filters']),
)
const filtersOpen = ref(false)
const activeFilterCount = computed(() => Object.keys(props.crud.columnFilters).length)
watch(filtersCollapsed, (v) => {
  if (!v) filtersOpen.value = false
})

const cm = ref<InstanceType<typeof WMenu> | null>(null)

function selectRow(row: Record<string, unknown>) {
  selectedRow.value = row
}

// --- Clique na linha (row-click + opt-in config.openOnRowClick) ---

const openOnRowClick = computed(() => props.crud.config.openOnRowClick === true)

// Alvos que têm ação própria dentro da linha/card: o clique neles não é "clique
// na linha". O DataTable já ignora parte (isClickable), mas não o padding da
// célula de seleção nem a célula em edição; o card não tem filtro nenhum.
const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  'label',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[contenteditable]',
  '[data-p-selection-column="true"]',
  '[data-p-cell-editing="true"]',
].join(',')

function isInteractiveTarget(event: Event): boolean {
  const target = event.target
  return target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null
}

// Duplo clique = clique, clique, dblclick: sem trava abriria (e, com
// fetchDetailOnEdit, buscaria o detalhe) mais de uma vez. Com fetchDetailOnEdit o
// diálogo só fica visível depois do GET — `opening` cobre essa janela.
let opening = false

/** Caminho único de "abrir" a linha — o do duplo clique no card e o do link `?abrir=`. */
function openRow(row: Record<string, unknown>, mode: 'edit' | 'view' = 'edit') {
  if (mode === 'edit' && props.crud.config.canEdit === false) return
  if (props.crud.dialogVisible.value || opening) return
  const pending = mode === 'edit' ? props.crud.openEditDialog(row) : props.crud.openViewDialog(row)
  if (pending) {
    opening = true
    pending.finally(() => (opening = false))
  }
}

function handleRowClick(event: Event, row: Record<string, unknown>) {
  if (isInteractiveTarget(event)) return
  // O DataTable manda Enter e Espaço pelo mesmo row-click; Espaço só seleciona.
  if (event instanceof KeyboardEvent && event.key !== 'Enter') return
  emit('row-click', row)
  // Sem abrir no clique, o clique torna a linha ativa (alvo do trilho). Em seleção
  // múltipla é o único caminho: o DataTable não tem selectionMode e os checkboxes
  // ficam intocados.
  if (!openOnRowClick.value) selectedRow.value = row
  if (openOnRowClick.value && !isCellEdit.value) openRow(row)
}

// Marcar ou desmarcar uma caixa é a interação mais recente: a linha ativa anterior (do
// clique ou do botão direito) deixa de ser o alvo do trilho, que passa ao único item
// marcado. Sem isso o trilho seguia agindo sobre a linha do clique direito, com outra
// marcada na caixa.
watch(
  () => props.crud.selectedItems.value,
  () => {
    if (isMultiSelect.value && selectedRow.value) selectedRow.value = null
  },
)

// Alvo das ações do trilho: a linha ativa; sem ela, em seleção múltipla, o único
// item marcado.
const railRow = computed<Record<string, unknown> | null>(() => {
  if (selectedRow.value) return selectedRow.value
  const marcados = props.crud.selectedItems.value
  return isMultiSelect.value && marcados.length === 1 ? marcados[0] : null
})

// Recarga troca os objetos da lista: a linha ativa passa a ser a cópia nova (o trilho lê o
// estado atual dela) ou some, se saiu da lista.
watch(
  () => props.crud.items.value,
  (items) => {
    const atual = selectedRow.value
    if (!atual || items.includes(atual)) return
    const pk = props.crud.config.pk || 'id'
    const nova = items.find((r) => (r as Record<string, unknown>)[pk] === atual[pk])
    selectedRow.value = (nova as Record<string, unknown> | undefined) ?? null
  },
)

// Realce da linha (`.w-row--flash`) e do cartão (`.w-crud-card--flash`) recém-salvos; só
// anima no perfil fluent. Sai depois de FLASH_MS (= --w-motion-slow) ou no próximo save.
const FLASH_MS = 380
const flashId = ref<unknown>(null)
let flashTimer: ReturnType<typeof setTimeout> | undefined

async function saveAndFlash() {
  const saved = await props.crud.save()
  if (!saved) return
  clearTimeout(flashTimer)
  flashId.value = (saved as Record<string, unknown>)[props.crud.config.pk || 'id'] ?? null
  flashTimer = setTimeout(() => (flashId.value = null), FLASH_MS)
}

const isFlash = (row: Record<string, unknown>) =>
  flashId.value != null && flashId.value === row[props.crud.config.pk || 'id']

// Seleção múltipla: o DataTable não destaca a linha ativa sozinho.
function rowClass(row: Record<string, unknown>) {
  const pk = props.crud.config.pk || 'id'
  return (
    [
      isMultiSelect.value && selectedRow.value?.[pk] === row[pk] ? 'p-datatable-row-selected' : '',
      isFlash(row) ? 'w-row--flash' : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined
  )
}

function onTableRowClick(e: { originalEvent: Event; data: Record<string, unknown> }) {
  handleRowClick(e.originalEvent, e.data)
}

function onCardClick(event: MouseEvent, row: Record<string, unknown>) {
  if (props.cardBare) return
  selectRow(row)
  handleRowClick(event, row)
}

function onCardDblClick(row: Record<string, unknown>) {
  // Com openOnRowClick o clique simples já abriu.
  if (props.cardBare || openOnRowClick.value) return
  openRow(row)
}

function onRowContextMenu(event: { originalEvent: Event; data: Record<string, unknown> }) {
  if (!props.contextMenu) return
  selectedRow.value = event.data
  cm.value?.show(event.originalEvent)
}

function onCardContextMenu(event: MouseEvent, row: Record<string, unknown>) {
  if (!props.contextMenu) return
  event.preventDefault()
  selectedRow.value = row
  cm.value?.show(event)
}

const contextMenuItems = computed<MenuItem[]>(() => {
  const row = selectedRow.value
  if (!row) return []
  const items: MenuItem[] = [
    {
      label: 'Ver detalhes',
      icon: 'pi pi-eye',
      command: () => props.crud.openViewDialog(row),
    },
  ]
  // Todas as actions (default + customizadas) entram aqui.
  for (const action of effectiveRowActions.value) {
    if (!isActionVisible(action, row)) continue
    items.push({
      label: actionLabel(action),
      icon: action.icon,
      class: action.severity === 'danger' ? 'w-crud-ctx-danger' : undefined,
      disabled: isActionDisabled(action, row),
      command: () => handleRowAction(action, row),
    })
  }
  if (props.showPrint) {
    items.push({
      label: 'Imprimir',
      icon: 'pi pi-print',
      command: () => emit('print', row),
    })
  }
  if (props.exportCsv) {
    items.push({ separator: true })
    items.push({
      label: props.csvScope === 'all' ? 'Exportar tudo (CSV)' : 'Exportar página (CSV)',
      icon: 'pi pi-download',
      command: () => doExportCsv(),
    })
  }
  return items
})

// Itens do menu ⋮ (trilho recolhido no celular): as mesmas ações do trilho, na mesma ordem.
// Ação de linha sem linha ativa fica desabilitada, como o botão do trilho.
const railMenuItems = computed<MenuItem[]>(() => {
  const row = railRow.value
  const items: MenuItem[] = []
  if (canCreate.value) {
    items.push({ label: 'Novo', icon: 'pi pi-plus', command: () => props.crud.openCreateDialog() })
  }
  const acoes = effectiveRowActions.value.filter((a) => !row || isActionVisible(a, row))
  if (items.length && acoes.length) items.push({ separator: true })
  for (const action of acoes) {
    items.push({
      label: actionLabel(action),
      icon: action.icon,
      class: action.severity === 'danger' ? 'w-crud-ctx-danger' : undefined,
      disabled: !row || isActionDisabled(action, row),
      command: () => row && handleRowAction(action, row),
    })
  }
  if (items.length && (props.showPrint || props.exportCsv)) items.push({ separator: true })
  if (props.showPrint) {
    items.push({
      label: 'Imprimir',
      icon: 'pi pi-print',
      disabled: !row,
      command: () => railPrint(),
    })
  }
  if (props.exportCsv) {
    items.push({ label: csvLabel.value, icon: 'pi pi-download', command: () => doExportCsv() })
  }
  return items
})

// --- Action rail handlers ---

function railPrint() {
  if (railRow.value) emit('print', railRow.value)
}

// --- CSV export (visible columns) ---

const exporting = ref(false)

async function doExportCsv() {
  if (exporting.value) return
  exporting.value = true
  try {
    const rows =
      props.csvScope === 'page'
        ? props.crud.items.value
        : await props.crud.fetchAll(props.csvPageSize)
    const csv = toCsv(rows, visibleColumns.value)
    downloadCsv(csv, props.csvFilename)
  } finally {
    exporting.value = false
  }
}

// --- Piso da tabela ---

/** Largura que a coluna declara no `style` (`min-width` vence `width`). */
function larguraDeclarada(style?: string): string | undefined {
  if (!style) return undefined
  const min = /(?:^|;)\s*min-width\s*:\s*([^;!]+)/i.exec(style)?.[1]
  const fixa = /(?:^|;)\s*width\s*:\s*([^;!]+)/i.exec(style)?.[1]
  return (min ?? fixa)?.trim()
}

/** Coluna do título na tabela: a primeira visível SEM largura declarada (o
 *  código de 8rem que abre o schema não é o que se esmaga), senão a primeira. O
 *  DataTable usa layout automático, que espreme as colunas sem largura até a
 *  palavra mais longa — o título caía a uma palavra por linha. Ela ganha piso
 *  (`--w-col-title-min`) na tabela e no piso. */
const campoTitulo = computed(
  () =>
    (visibleColumns.value.find((c) => !larguraDeclarada(c.style)) ?? visibleColumns.value[0])
      ?.field,
)

/** String, não array: o `Column` do PrimeVue declara `headerClass`/`bodyClass` como String. */
function colClass(col: { field: string; align?: string }) {
  return [colAlignClass(col), col.field === campoTitulo.value ? 'w-crud-col-title' : '']
    .filter(Boolean)
    .join(' ')
}

/** Piso da tabela: o título no `--w-col-title-min` (ou no que declarar, se
 *  maior), as demais colunas no que declaram ou em `--w-col-min`, mais seleção,
 *  expansor e a coluna de ações. A rail fica fora: a régua é a área ao lado dela.
 *  Sai como string `calc()` que o navegador resolve. */
const pisoCss = computed(() => {
  const partes: string[] = []
  if (isMultiSelect.value) partes.push('var(--w-col-narrow)')
  if (props.expandable) partes.push('var(--w-col-narrow)')
  for (const col of visibleColumns.value) {
    const declarada = larguraDeclarada(col.style)
    if (col.field !== campoTitulo.value) partes.push(declarada ?? 'var(--w-col-min)')
    else if (declarada) partes.push(`max(var(--w-col-title-min), ${declarada})`)
    else partes.push('var(--w-col-title-min)')
  }
  if (hasActions.value && !props.actionRail) partes.push(actionsWidth.value)
  return partes.length ? `calc(${partes.join(' + ')})` : undefined
})

/** O piso vira `min-width` do `<table>`: abaixo dele o contêiner da tabela rola na
 *  horizontal em vez de esmagar o título (ou cortar, sob o `overflow: hidden`). */
const tableStyle = computed(() => (pisoCss.value ? { '--w-crud-min': pisoCss.value } : undefined))

/** A DataTable reserva uma coluna ao lado do cabeçalho do grupo (`colspan` = colunas - 1), o
 *  que deixa a faixa curta; aqui ela ocupa a largura toda. */
const tablePt = computed(() => ({
  pcPaginator: { root: { class: 'w-crud-paginator' } },
  ...(loader ? { mask: { class: 'w-crud-mask' } } : {}),
  ...(isGrouped.value
    ? {
        rowGroupHeaderCell: {
          colspan:
            (isMultiSelect.value ? 1 : 0) +
            (props.expandable ? 1 : 0) +
            visibleColumns.value.length +
            (hasActions.value && !props.actionRail ? 1 : 0),
        },
      }
    : {}),
}))

// --- Estado na URL (ligado por padrão; `urlState: false` desliga) ---

const vnodeProps = getCurrentInstance()?.vnode.props ?? {}
const urlStateExplicit = 'urlState' in vnodeProps || 'url-state' in vnodeProps
const urlSync = props.urlState
  ? useUrlState(typeof props.urlState === 'string' ? props.urlState : '', urlStateExplicit)
  : null
// O id só vai para a query se o consumidor usa `v-model:selected-row`.
const idBound = 'onUpdate:selectedRow' in vnodeProps || 'onUpdate:selected-row' in vnodeProps
// Enquanto o `id` da URL espera os itens chegarem, o watch não pode apagá-lo.
let pendingId: string | null = null

function urlFilterCols(): ColumnDef[] {
  return filterableColumns.value
}
function filterToUrl(v: unknown): string | null {
  if (Array.isArray(v)) {
    return v.length && v.every((x) => ['string', 'number', 'boolean'].includes(typeof x))
      ? v.join(',')
      : null
  }
  return ['string', 'number', 'boolean'].includes(typeof v) && v !== '' ? String(v) : null
}
function filterFromUrl(col: ColumnDef, raw: string): unknown {
  const type = col.filter?.type || 'text'
  if (type === 'numeric') return Number.isNaN(Number(raw)) ? undefined : Number(raw)
  if (type === 'boolean') return raw === 'true' ? true : raw === 'false' ? false : undefined
  if (type === 'select') {
    const opts = col.filter?.options ?? []
    const one = opts.find((o) => String(o.value) === raw)
    if (one) return one.value
    const many = raw.split(',').map((r) => opts.find((o) => String(o.value) === r)?.value)
    return many.length > 1 && many.every((v) => v !== undefined) ? many : undefined
  }
  return raw
}
/** Aplica a query ao crud — chamado antes do primeiro fetch. */
function restoreFromUrl(): void {
  if (!urlSync) return
  const crud = props.crud
  const search = urlSync.get('search')
  if (search) crud.search.value = search
  for (const col of urlFilterCols()) {
    const raw = urlSync.get(`f_${fParam(col)}`)
    const v = raw === undefined ? undefined : filterFromUrl(col, raw)
    if (v !== undefined) crud.columnFilters[fParam(col)] = v
  }
  const page = Number(urlSync.get('page'))
  if (Number.isInteger(page) && page > 1) crud.pagination.page = page
  const sort = urlSync.get('sort')
  if (sort) {
    const desc = sort.startsWith('-')
    const field = desc ? sort.slice(1) : sort
    if (crud.config.columns.some((c) => c.sortable && (c.sortField || c.field) === field)) {
      crud.sort.field = field
      crud.sort.order = desc ? -1 : 1
    }
  }
  if (idBound) pendingId = urlSync.get('id') ?? null
}
function urlHasFilters(): boolean {
  return (
    !!urlSync &&
    (urlSync.get('search') !== undefined ||
      urlFilterCols().some((c) => urlSync.get(`f_${fParam(c)}`) !== undefined))
  )
}
function writeToUrl(): void {
  if (!urlSync) return
  const crud = props.crud
  const patch: Record<string, string | null> = {
    search: crud.search.value || null,
    page: crud.pagination.page > 1 ? String(crud.pagination.page) : null,
    sort:
      crud.sort.field && crud.sort.order !== 0
        ? `${crud.sort.order === -1 ? '-' : ''}${crud.sort.field}`
        : null,
  }
  for (const col of urlFilterCols()) {
    patch[`f_${fParam(col)}`] = filterToUrl(crud.columnFilters[fParam(col)])
  }
  if (idBound && pendingId === null) {
    const id = selectedRow.value?.[crud.config.pk || 'id']
    patch.id = id === undefined || id === null ? null : String(id)
  }
  urlSync.write(patch)
}
if (urlSync) {
  watch(
    () => [
      props.crud.search.value,
      props.crud.pagination.page,
      props.crud.sort.field,
      props.crud.sort.order,
      JSON.stringify(props.crud.columnFilters),
      selectedRow.value,
    ],
    writeToUrl,
  )
  // `id` da URL: espera o primeiro lote de itens; ausente nele, limpa a seleção e a query.
  watch(
    () => props.crud.items.value,
    (items) => {
      if (pendingId === null) return
      const pk = props.crud.config.pk || 'id'
      const row = items.find((r) => String((r as Record<string, unknown>)[pk]) === pendingId)
      pendingId = null
      selectedRow.value = (row as Record<string, unknown> | undefined) ?? null
      writeToUrl()
    },
  )
}

// --- Formulário na URL: `novo=1` (criar, duplicar) e `abrir=<pk>` (editar, ver) ---

// Como o link abre um registro: o modo do `openRow`. Ver só quando a configuração tem a ação
// `view` sem handler próprio (o "Ver detalhes" fixo do menu de contexto não conta).
function urlOpenMode(): 'edit' | 'view' | null {
  if (props.crud.config.canEdit !== false) return 'edit'
  return effectiveRowActions.value.some((a) => a.action === 'view' && !a.handler) ? 'view' : null
}
// Formulário embutido que não abre de jeito nenhum (a tela tem o seu): as chaves são do app.
const urlDialogOn = (): boolean => !!urlSync && (canCreate.value || urlOpenMode() !== null)

const SAFE_ID = /^[A-Za-z0-9_-]+$/

type DialogKeys = { novo: string | null; abrir: string | null }
const NO_DIALOG: DialogKeys = { novo: null, abrir: null }
/** O que o diálogo aberto agora põe na URL. */
function dialogKeys(): DialogKeys {
  const c = props.crud
  if (!c.dialogVisible.value) return NO_DIALOG
  const item = c.editingItem.value as Record<string, unknown> | null
  if (!item) return { novo: '1', abrir: null }
  const id = item[c.config.pk || 'id']
  return id === undefined || id === null ? NO_DIALOG : { novo: null, abrir: String(id) }
}
// O último valor escrito pelo próprio componente: a query voltar com ele não é mudança de fora.
let urlDialog: DialogKeys = NO_DIALOG
function writeDialogKeys(): void {
  urlDialog = dialogKeys()
  urlSync?.write(urlDialog)
}
// Cada aplicação da URL ganha um número; a que foi superada (ou a tela desmontou) não abre nem escreve.
let dialogSeq = 0
let applying = false
let unmounted = false
const { confirmDiscard } = useAppConfirm()

/** Fecha pelo caminho normal; com alteração, pergunta antes. `false` = a pessoa ficou. */
async function closeDialogForUrl(): Promise<boolean> {
  const c = props.crud
  if (!c.dialogVisible.value) return true
  if (c.isDirty?.value && !(await confirmDiscard())) return false
  c.dialogVisible.value = false
  c.editingItem.value = null
  return true
}

/** Leva o diálogo ao que a URL pede; ao fim, a URL reflete o que ficou aberto. */
async function applyDialogUrl(novo?: string, abrirRaw?: string): Promise<void> {
  const my = ++dialogSeq
  // O id vem de fora (link): só formato seguro (uuid, inteiro, slug); o resto é ausente e a chave sai.
  const abrir = abrirRaw && SAFE_ID.test(abrirRaw) ? abrirRaw : undefined
  applying = true
  // `abrir` ganha de `novo`; os dois juntos terminam com `novo` limpo.
  const want: DialogKeys = abrir
    ? { novo: null, abrir }
    : novo === '1'
      ? { novo: '1', abrir: null }
      : NO_DIALOG
  try {
    const cur = dialogKeys()
    if (cur.novo === want.novo && cur.abrir === want.abrir) return
    if (!(await closeDialogForUrl()) || my !== dialogSeq) return
    if (want.novo) {
      if (canCreate.value) props.crud.openCreateDialog()
      return
    }
    const mode = urlOpenMode()
    if (!want.abrir || !mode) return
    // Sempre pelo id: a linha pode nem estar na página atual.
    const row = await props.crud.fetchById(want.abrir)
    if (row && my === dialogSeq && !unmounted) openRow(row as Record<string, unknown>, mode)
  } finally {
    if (my === dialogSeq && !unmounted) {
      applying = false
      writeDialogKeys()
    }
  }
}

if (urlSync && urlDialogOn()) {
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as
    { currentRoute: { value: { path: string } } } | undefined
  const mountPath = router?.currentRoute.value.path
  // Abrir, fechar, salvar, descartar: a URL acompanha (salvo no meio de uma aplicação da URL).
  watch(
    () => JSON.stringify(dialogKeys()),
    () => {
      if (!applying) writeDialogKeys()
    },
  )
  // Mudança de fora (link para a mesma tela, URL editada); a própria escrita volta igual e passa.
  watch([urlSync.ref('novo'), urlSync.ref('abrir')], ([novo, abrir]) => {
    // Saindo para outra rota a query some, mas não é pedido para fechar (nem perguntar).
    if (router?.currentRoute.value.path !== mountPath) return
    if ((novo ?? null) === urlDialog.novo && (abrir ?? null) === urlDialog.abrir) return
    void applyDialogUrl(novo, abrir)
  })
  if (import.meta.env?.DEV && typeof props.urlState !== 'string') {
    // Dois sem prefixo na mesma rota reagiriam ao mesmo `abrir`.
    const path = mountPath
    if (path) {
      const n = (unprefixedOnPath.get(path) ?? 0) + 1
      unprefixedOnPath.set(path, n)
      if (n > 1) {
        warnOnce(
          `crud-url-prefix:${path}`,
          `[WCrudView] dois WCrudView sem prefixo em ${path}: os dois reagem a \`novo\`/\`abrir\`. Dê \`url-state="<prefixo>"\` a um deles.`,
        )
      }
      onBeforeUnmount(() => unprefixedOnPath.set(path, (unprefixedOnPath.get(path) ?? 1) - 1))
    }
  }
}
onBeforeUnmount(() => {
  clearTimeout(flashTimer)
  unmounted = true
  dialogSeq++
})

// --- Init ---

onMounted(() => {
  displayMode.value = loadView()
  loadColumnState()
  // URL ganha do localStorage quando traz busca ou filtro; senão `persistState` restaura.
  if (!urlHasFilters()) loadFilters()
  restoreFromUrl() // tudo restaurado ANTES do init: o primeiro fetch já sai com o estado
  if (props.autoInit) {
    props.crud.init()
  }
  if (urlSync && urlDialogOn()) {
    const novo = urlSync.get('novo')
    const abrir = urlSync.get('abrir')
    if (novo !== undefined || abrir !== undefined) void applyDialogUrl(novo, abrir)
  }
})
</script>

<template>
  <div
    class="w-crud"
    :class="{
      'w-crud--composed': composed,
      'w-crud--rail-menu': railCollapsed,
      'w-crud--filters-drawer': filtersCollapsed,
    }"
  >
    <!-- Header -->
    <div v-if="showHeader" class="w-crud-header">
      <div class="w-crud-header-content">
        <div class="w-crud-title-row">
          <h1 class="w-crud-title">{{ title }}</h1>
          <span
            v-if="showCount"
            class="w-crud-count"
            aria-live="polite"
            :aria-busy="crud.loading.value || undefined"
          >
            {{ countLabel }}
          </span>
        </div>
        <p v-if="subtitle" class="w-crud-subtitle">{{ subtitle }}</p>
      </div>
      <div class="w-crud-header-actions">
        <slot name="header-actions" />
        <WButton
          v-if="canCreate && !actionRail"
          label="Novo"
          icon="pi pi-plus"
          @click="crud.openCreateDialog()"
        />
      </div>
    </div>

    <!-- KPIs -->
    <slot name="before-table">
      <div v-if="allKpis.length" class="w-crud-kpis">
        <div v-for="(kpi, idx) in allKpis" :key="idx" class="w-crud-kpi">
          <div :class="['w-crud-kpi-icon', kpi.severity ? `w-crud-kpi-icon--${kpi.severity}` : '']">
            <i :class="[kpi.icon]" :style="kpi.color ? `color: ${kpi.color}` : ''" />
          </div>
          <div class="w-crud-kpi-content">
            <div class="w-crud-kpi-label">{{ kpi.label }}</div>
            <div class="w-crud-kpi-value">{{ kpi.value }}</div>
          </div>
        </div>
      </div>
    </slot>

    <!-- Content (table/cards + optional action rail) -->
    <div class="w-crud-content" :class="{ 'w-crud-content--rail': railVisible && !railCollapsed }">
      <div ref="conteudo" class="w-crud-content-main">
        <!-- Sonda do piso (só em `fit`): caixa com a largura do piso da tabela, que o
             navegador resolve e o ResizeObserver lê em px, presa num envelope de
             altura 0 com `overflow: hidden` para não rolar a página. -->
        <div v-if="ajusteAoPiso" class="w-crud-probe" aria-hidden="true">
          <div ref="sonda" :style="{ width: pisoCss ?? '0' }" />
        </div>
        <!-- Table -->
        <div
          v-if="isView('table')"
          class="w-crud-table"
          :class="{ 'w-crud-table--grouped': isGrouped }"
        >
          <!-- Barra de ações em lote (seleção múltipla) -->
          <div v-if="isMultiSelect && crud.selectedItems.value.length" class="w-crud-bulkbar">
            <span class="w-crud-bulkbar__count">
              {{ crud.selectedItems.value.length }} selecionado(s)
            </span>
            <slot name="bulk-actions" :selected="crud.selectedItems.value" :crud="crud">
              <WButton
                v-for="ba in crud.config.bulkActions || []"
                :key="ba.action"
                :label="ba.label"
                :icon="ba.icon"
                :variant="ba.severity === 'danger' ? 'danger' : 'primary'"
                size="sm"
                :disabled="ba.disabled ? ba.disabled(crud.selectedItems.value) : false"
                @click="ba.handler(crud.selectedItems.value)"
              />
            </slot>
            <WButton
              v-tooltip.top="'Limpar seleção'"
              variant="ghost"
              icon-only
              icon="pi pi-times"
              aria-label="Limpar seleção"
              size="sm"
              @click="crud.clearSelection()"
            />
          </div>
          <DataTable
            ref="tableRef"
            v-model:expanded-rows="expandedRows"
            :value="displayItems"
            :loading="skeleton ? crud.loading.value && !!displayItems.length : crud.loading.value"
            :row-group-mode="isGrouped ? 'subheader' : undefined"
            :group-rows-by="groupRowsBy"
            :expandable-row-groups="isGrouped"
            :expanded-row-groups="isGrouped ? expandedGroupKeys : undefined"
            paginator
            :rows="crud.pagination.pageSize"
            :first="paginatorFirst"
            :total-records="crud.pagination.rows"
            :rows-per-page-options="[10, 20, 50]"
            paginator-template="CurrentPageReport PrevPageLink NextPageLink"
            :current-page-report-template="pageReportTemplate"
            :pt="tablePt"
            lazy
            striped-rows
            removable-sort
            size="small"
            :sort-field="crud.sort.field ?? undefined"
            :sort-order="crud.sort.order"
            :data-key="crud.config.pk || 'id'"
            :table-style="tableStyle"
            :edit-mode="isCellEdit ? 'cell' : undefined"
            :selection="
              isMultiSelect
                ? crud.selectedItems.value
                : actionRail || contextMenu
                  ? selectedRow
                  : undefined
            "
            :selection-mode="
              isMultiSelect ? undefined : actionRail || contextMenu ? 'single' : undefined
            "
            :context-menu="contextMenu"
            :context-menu-selection="contextMenu ? selectedRow : undefined"
            @update:selection="
              (v: any) => (isMultiSelect ? (crud.selectedItems.value = v) : (selectedRow = v))
            "
            @update:context-menu-selection="(v: any) => (selectedRow = v)"
            @update:expanded-row-groups="onExpandedGroupsChange"
            @row-contextmenu="onRowContextMenu"
            :row-class="rowClass"
            @row-click="onTableRowClick"
            @page="crud.onPage"
            @sort="(e: any) => crud.onSort({ sortField: e.sortField, sortOrder: e.sortOrder })"
            @row-expand="(e) => emit('row-expand', e.data)"
            @row-collapse="(e) => emit('row-collapse', e.data)"
            @cell-edit-complete="onCellEditComplete"
          >
            <template #header>
              <div class="w-crud-toolbar">
                <div class="w-crud-toolbar-start">
                  <!-- Linha da busca: `display: contents` na mesa; no celular junta a busca, que ocupa
                       a largura do card, e o ⋮ com as ações do trilho. -->
                  <div
                    v-if="showSearch || railCollapsed || filtersCollapsed"
                    class="w-crud-search-row"
                  >
                    <IconField v-if="showSearch">
                      <InputIcon class="pi pi-search" />
                      <InputText
                        :model-value="crud.search.value"
                        placeholder="Buscar..."
                        aria-label="Buscar"
                        class="w-crud-search"
                        @input="crud.onSearch"
                      />
                    </IconField>
                    <span v-if="filtersCollapsed" class="w-crud-filters-btn">
                      <WButton
                        variant="ghost"
                        icon-only
                        icon="pi pi-filter"
                        aria-label="Filtros"
                        aria-haspopup="dialog"
                        @click="filtersOpen = true"
                      />
                      <span v-if="activeFilterCount > 0" class="w-crud-filters-btn__count">{{
                        activeFilterCount
                      }}</span>
                    </span>
                    <template v-if="railCollapsed">
                      <slot name="rail-actions" :selected="railRow" :crud="crud" />
                      <WButton
                        variant="ghost"
                        icon-only
                        icon="pi pi-ellipsis-v"
                        aria-label="Ações"
                        aria-haspopup="menu"
                        class="w-crud-rail-menu-btn"
                        @click="(e: Event) => railMenuRef?.toggle(e)"
                      />
                    </template>
                  </div>
                  <span
                    v-if="!showHeader && showCount"
                    class="w-crud-count"
                    aria-live="polite"
                    :aria-busy="crud.loading.value || undefined"
                  >
                    {{ countLabel }}
                  </span>
                  <slot name="toolbar-start" />
                  <!-- Filtros declarativos de coluna (ColumnDef.filter): moram na toolbar do
                       grid, ao lado da busca — nunca numa faixa própria acima da tabela. -->
                  <WCrudFilters
                    v-if="!filtersCollapsed"
                    :crud="crud"
                    :columns="filterableColumns"
                    :param-of="fParam"
                    :on-text="onTextFilter"
                  >
                    <slot name="toolbar-filters" />
                  </WCrudFilters>
                </div>
                <div class="w-crud-toolbar-end">
                  <slot name="toolbar-actions" />
                  <template v-if="groups.length > 1">
                    <WButton
                      v-tooltip.top="'Expandir grupos'"
                      variant="ghost"
                      icon-only
                      icon="pi pi-angle-double-down"
                      aria-label="Expandir grupos"
                      size="sm"
                      @click="setAllGroupsCollapsed(false)"
                    />
                    <WButton
                      v-tooltip.top="'Recolher grupos'"
                      variant="ghost"
                      icon-only
                      icon="pi pi-angle-double-up"
                      aria-label="Recolher grupos"
                      size="sm"
                      @click="setAllGroupsCollapsed(true)"
                    />
                  </template>
                  <template v-if="persistState">
                    <WButton
                      v-tooltip.top="'Colunas'"
                      variant="ghost"
                      icon-only
                      icon="pi pi-sliders-h"
                      aria-label="Colunas"
                      aria-haspopup="dialog"
                      size="sm"
                      @click="chooser?.toggle($event)"
                    />
                    <WPopover ref="chooser">
                      <div class="w-crud-chooser">
                        <div
                          v-for="col in baseColumns"
                          :key="col.field"
                          class="w-crud-chooser__item"
                        >
                          <Checkbox
                            :model-value="!columnState.hidden.includes(col.field)"
                            :input-id="`wcrud-col-${col.field}`"
                            binary
                            @update:model-value="(v) => toggleColumn(col.field, !!v)"
                          />
                          <label :for="`wcrud-col-${col.field}`" class="w-crud-chooser__label">
                            {{ col.header }}
                          </label>
                        </div>
                      </div>
                    </WPopover>
                  </template>
                  <WButton
                    v-if="exportCsv && !railCollapsed"
                    v-tooltip.top="csvLabel"
                    variant="ghost"
                    icon-only
                    icon="pi pi-download"
                    :aria-label="csvLabel"
                    size="sm"
                    :loading="exporting"
                    @click="doExportCsv"
                  />
                  <div v-if="canToggleView" class="w-crud-view-toggle">
                    <WButton
                      v-tooltip.top="'Ver como tabela'"
                      icon-only
                      icon="pi pi-table"
                      aria-label="Ver como tabela"
                      :aria-pressed="isView('table')"
                      size="sm"
                      :variant="isView('table') ? 'secondary' : 'ghost'"
                      @click="setView('table')"
                    />
                    <WButton
                      v-tooltip.top="'Ver como cards'"
                      icon-only
                      icon="pi pi-th-large"
                      aria-label="Ver como cards"
                      :aria-pressed="isView('cards')"
                      size="sm"
                      :variant="isView('cards') ? 'secondary' : 'ghost'"
                      @click="setView('cards')"
                    />
                  </div>
                  <WButton
                    v-if="!showHeader && canCreate && !actionRail"
                    label="Novo"
                    icon="pi pi-plus"
                    @click="crud.openCreateDialog()"
                  />
                </div>
              </div>
            </template>

            <template v-if="loader" #loading><WLoader size="md" /></template>

            <template #empty>
              <!-- Carregando sem linhas: esqueleto (depois do delay) em vez de "nenhum registro". -->
              <div v-if="skeleton && loader && crud.loading.value" class="w-crud-loader">
                <WLoader v-if="showSkeleton" size="md" />
              </div>
              <WSkeleton
                v-else-if="skeleton && crud.loading.value"
                v-show="showSkeleton"
                variant="rows"
                :count="Math.min(crud.pagination.pageSize, 8)"
              />
              <slot v-else name="empty">
                <div class="w-crud-empty">
                  <div class="w-crud-empty-icon">
                    <i class="pi pi-inbox" />
                  </div>
                  <p class="w-crud-empty-title">Nenhum registro encontrado</p>
                  <p class="w-crud-empty-text">
                    Tente ajustar sua busca{{ canCreate ? ' ou crie um novo registro' : '' }}
                  </p>
                </div>
              </slot>
            </template>

            <template v-if="isGrouped" #groupheader="{ data }">
              <span v-if="groupOf(data)" class="w-crud-group-head">
                <slot name="group-header" v-bind="groupOf(data)!">
                  <span class="w-crud-group-label">{{ groupOf(data)!.label }}</span>
                </slot>
                <span class="w-crud-group-meta">
                  <slot name="group-meta" v-bind="groupOf(data)!">
                    <Tag :value="String(groupOf(data)!.count)" severity="secondary" rounded />
                  </slot>
                </span>
              </span>
            </template>

            <!-- Seleção múltipla (checkbox) -->
            <Column v-if="isMultiSelect" selection-mode="multiple" class="w-col-narrow" />

            <!-- Expander -->
            <Column v-if="expandable" expander class="w-col-narrow" />

            <!-- Data columns -->
            <Column
              v-for="col in visibleColumns"
              :key="col.field"
              :field="col.field"
              :header="col.header"
              :sortable="col.sortable"
              :sort-field="col.sortField"
              :style="col.style"
              :header-class="colClass(col)"
              :body-class="colClass(col)"
            >
              <template #body="{ data }">
                <slot :name="`column-${col.field}`" :data="data" :value="data[col.field]">
                  <WCrudColumnRenderer :column="col" :value="data[col.field]" :row-data="data" />
                </slot>
              </template>
              <template v-if="isCellEdit && inlineField(col.field)" #editor="{ data }">
                <InputNumber
                  v-if="['number', 'currency'].includes(inlineField(col.field)?.type || '')"
                  :model-value="(data[col.field] as number) ?? null"
                  fluid
                  @update:model-value="
                    (v) => {
                      data[col.field] = v
                    }
                  "
                />
                <InputText
                  v-else
                  :model-value="(data[col.field] as string) ?? ''"
                  fluid
                  @update:model-value="
                    (v) => {
                      data[col.field] = v
                    }
                  "
                />
              </template>
            </Column>

            <!-- Actions column (oculta quando a action rail está ativa) -->
            <Column
              v-if="hasActions && !actionRail"
              header-class="w-crud-actions-header"
              :style="{ width: actionsWidth }"
            >
              <template #body="{ data }">
                <div class="w-crud-actions">
                  <template v-for="action in effectiveRowActions" :key="action.action">
                    <WButton
                      v-if="isActionVisible(action, data)"
                      v-tooltip.top="
                        action.disabledReason ? actionHint(action, data) : action.tooltip
                      "
                      icon-only
                      :icon="action.icon"
                      :aria-label="actionHint(action, data)"
                      :title="action.disabledReason ? actionHint(action, data) : undefined"
                      size="sm"
                      :variant="action.severity === 'danger' ? 'danger' : 'ghost'"
                      :disabled="isActionDisabled(action, data)"
                      @click="handleRowAction(action, data)"
                    />
                  </template>
                  <slot name="row-actions" :data="data" :crud="crud" />
                </div>
              </template>
            </Column>

            <!-- Expansion -->
            <template v-if="expandable" #expansion="slotProps">
              <slot name="expansion" :data="slotProps.data" />
            </template>
          </DataTable>
        </div>

        <!-- Cards view -->
        <div v-else class="w-crud-cards-wrap">
          <div class="w-crud-toolbar w-crud-toolbar--standalone">
            <div class="w-crud-toolbar-start">
              <!-- Linha da busca: `display: contents` na mesa; no celular junta a busca, que ocupa
                   a largura do card, e o ⋮ com as ações do trilho. -->
              <div v-if="showSearch || railCollapsed || filtersCollapsed" class="w-crud-search-row">
                <IconField v-if="showSearch">
                  <InputIcon class="pi pi-search" />
                  <InputText
                    :model-value="crud.search.value"
                    placeholder="Buscar..."
                    aria-label="Buscar"
                    class="w-crud-search"
                    @input="crud.onSearch"
                  />
                </IconField>
                <span v-if="filtersCollapsed" class="w-crud-filters-btn">
                  <WButton
                    variant="ghost"
                    icon-only
                    icon="pi pi-filter"
                    aria-label="Filtros"
                    aria-haspopup="dialog"
                    @click="filtersOpen = true"
                  />
                  <span v-if="activeFilterCount > 0" class="w-crud-filters-btn__count">{{
                    activeFilterCount
                  }}</span>
                </span>
                <template v-if="railCollapsed">
                  <slot name="rail-actions" :selected="railRow" :crud="crud" />
                  <WButton
                    variant="ghost"
                    icon-only
                    icon="pi pi-ellipsis-v"
                    aria-label="Ações"
                    aria-haspopup="menu"
                    class="w-crud-rail-menu-btn"
                    @click="(e: Event) => railMenuRef?.toggle(e)"
                  />
                </template>
              </div>
              <span
                v-if="!showHeader && showCount"
                class="w-crud-count"
                aria-live="polite"
                :aria-busy="crud.loading.value || undefined"
              >
                {{ countLabel }}
              </span>
              <slot name="toolbar-start" />
              <!-- Filtros declarativos de coluna (ColumnDef.filter): moram na toolbar do
                   grid, ao lado da busca — nunca numa faixa própria acima da tabela. -->
              <WCrudFilters
                v-if="!filtersCollapsed"
                :crud="crud"
                :columns="filterableColumns"
                :param-of="fParam"
                :on-text="onTextFilter"
              >
                <slot name="toolbar-filters" />
              </WCrudFilters>
            </div>
            <div class="w-crud-toolbar-end">
              <slot name="toolbar-actions" />
              <template v-if="groups.length > 1">
                <WButton
                  v-tooltip.top="'Expandir grupos'"
                  variant="ghost"
                  icon-only
                  icon="pi pi-angle-double-down"
                  aria-label="Expandir grupos"
                  size="sm"
                  @click="setAllGroupsCollapsed(false)"
                />
                <WButton
                  v-tooltip.top="'Recolher grupos'"
                  variant="ghost"
                  icon-only
                  icon="pi pi-angle-double-up"
                  aria-label="Recolher grupos"
                  size="sm"
                  @click="setAllGroupsCollapsed(true)"
                />
              </template>
              <WButton
                v-if="exportCsv && !railCollapsed"
                v-tooltip.top="csvLabel"
                variant="ghost"
                icon-only
                icon="pi pi-download"
                :aria-label="csvLabel"
                size="sm"
                :loading="exporting"
                @click="doExportCsv"
              />
              <div v-if="canToggleView" class="w-crud-view-toggle">
                <WButton
                  v-tooltip.top="'Ver como tabela'"
                  icon-only
                  icon="pi pi-table"
                  aria-label="Ver como tabela"
                  :aria-pressed="isView('table')"
                  size="sm"
                  :variant="isView('table') ? 'secondary' : 'ghost'"
                  @click="setView('table')"
                />
                <WButton
                  v-tooltip.top="'Ver como cards'"
                  icon-only
                  icon="pi pi-th-large"
                  aria-label="Ver como cards"
                  :aria-pressed="isView('cards')"
                  size="sm"
                  :variant="isView('cards') ? 'secondary' : 'ghost'"
                  @click="setView('cards')"
                />
              </div>
              <WButton
                v-if="!showHeader && canCreate && !actionRail"
                label="Novo"
                icon="pi pi-plus"
                @click="crud.openCreateDialog()"
              />
            </div>
          </div>

          <div
            v-if="crud.loading.value && (!skeleton || !crud.items.value.length)"
            class="w-crud-cards-loading"
          >
            <template v-if="skeleton">
              <div v-if="loader" class="w-crud-loader">
                <WLoader v-if="showSkeleton" size="md" />
              </div>
              <WSkeleton v-else-if="showSkeleton" variant="card" />
            </template>
            <i v-else class="pi pi-spin pi-spinner" />
          </div>

          <slot v-else-if="!crud.items.value.length" name="empty">
            <div class="w-crud-empty">
              <div class="w-crud-empty-icon">
                <i class="pi pi-inbox" />
              </div>
              <p class="w-crud-empty-title">Nenhum registro encontrado</p>
              <p class="w-crud-empty-text">
                Tente ajustar sua busca{{ canCreate ? ' ou crie um novo registro' : '' }}
              </p>
            </div>
          </slot>

          <!-- Lista acessível: na tabela o leitor anuncia linhas; no card, itens da lista
               nomeada pelo título (as mesmas consultas por papel nos dois modos). -->
          <template v-for="section in cardSections" v-else :key="section.group?.groupKey ?? ''">
            <div v-if="section.group" class="w-crud-group-bar">
              <button
                type="button"
                class="w-crud-group-toggle"
                :aria-expanded="!section.group.collapsed"
                :aria-label="`${section.group.collapsed ? 'Expandir' : 'Recolher'} ${section.group.label}`"
                @click="toggleGroup(section.group.groupKey)"
              >
                <i
                  :class="section.group.collapsed ? 'pi pi-chevron-right' : 'pi pi-chevron-down'"
                  aria-hidden="true"
                />
              </button>
              <span class="w-crud-group-head">
                <slot name="group-header" v-bind="section.group">
                  <span class="w-crud-group-label">{{ section.group.label }}</span>
                </slot>
                <span class="w-crud-group-meta">
                  <slot name="group-meta" v-bind="section.group">
                    <Tag :value="String(section.group.count)" severity="secondary" rounded />
                  </slot>
                </span>
              </span>
            </div>
            <div
              v-if="!section.group?.collapsed"
              class="w-crud-cards"
              :class="{ 'w-crud-cards--bare': cardBare }"
              role="list"
              :aria-label="section.group?.label ?? (title || undefined)"
            >
              <div
                v-for="(row, idx) in section.items"
                :key="(row[crud.config.pk || 'id'] as string | number) ?? idx"
                role="listitem"
                :class="[
                  cardBare
                    ? 'w-crud-card-bare'
                    : [
                        'w-crud-card',
                        {
                          'w-crud-card--selected':
                            selectedRow === row || (isMultiSelect && isChecked(row)),
                        },
                      ],
                  { 'w-crud-card--flash': isFlash(row) },
                ]"
                @click="onCardClick($event, row)"
                @dblclick="onCardDblClick(row)"
                @contextmenu="!cardBare && onCardContextMenu($event, row)"
              >
                <!-- Slot `card`: assume o CONTEÚDO do card (corpo + ações), mantendo o
                   wrapper do WCrudView (chrome, seleção, dblclick-editar, contextmenu,
                   toolbar/loading/empty/paginação). Sem o slot, cai no card padrão
                   (título + label:valor das `cardColumns` + ações de linha). -->
                <slot
                  name="card"
                  :data="row"
                  :crud="crud"
                  :columns="cardColumns"
                  :index="section.offset + idx"
                >
                  <div class="w-crud-card-body">
                    <label v-if="isMultiSelect" class="w-crud-card-select">
                      <Checkbox
                        binary
                        :model-value="isChecked(row)"
                        :aria-label="`Selecionar ${String(row[cardColumns[0]?.field] ?? '')}`"
                        @update:model-value="toggleChecked(row)"
                      />
                      <span>Selecionar</span>
                    </label>
                    <div
                      v-for="(col, ci) in cardColumns"
                      :key="col.field"
                      class="w-crud-card-row"
                      :class="{ 'w-crud-card-row--title': ci === 0 }"
                    >
                      <span v-if="ci !== 0" class="w-crud-card-label">{{ col.header }}</span>
                      <span class="w-crud-card-value">
                        <slot :name="`column-${col.field}`" :data="row" :value="row[col.field]">
                          <WCrudColumnRenderer
                            :column="col"
                            :value="row[col.field]"
                            :row-data="row"
                          />
                        </slot>
                      </span>
                    </div>
                  </div>
                  <div v-if="hasActions && !actionRail" class="w-crud-card-actions">
                    <template v-for="action in effectiveRowActions" :key="action.action">
                      <WButton
                        v-if="isActionVisible(action, row)"
                        v-tooltip.top="
                          action.disabledReason ? actionHint(action, row) : action.tooltip
                        "
                        icon-only
                        :icon="action.icon"
                        :aria-label="actionHint(action, row)"
                        :title="action.disabledReason ? actionHint(action, row) : undefined"
                        size="sm"
                        :variant="action.severity === 'danger' ? 'danger' : 'ghost'"
                        :disabled="isActionDisabled(action, row)"
                        @click="handleRowAction(action, row)"
                      />
                    </template>
                    <slot name="row-actions" :data="row" :crud="crud" />
                  </div>
                </slot>
              </div>
            </div>
          </template>

          <Paginator
            v-if="crud.items.value.length"
            :rows="crud.pagination.pageSize"
            :total-records="crud.pagination.rows"
            :first="paginatorFirst"
            :rows-per-page-options="[10, 20, 50]"
            template="CurrentPageReport PrevPageLink NextPageLink"
            :current-page-report-template="pageReportTemplate"
            class="w-crud-paginator"
            @page="crud.onPage"
          />
        </div>
      </div>
      <!-- /.w-crud-content-main -->

      <!-- Floating action rail (todas as actions vivem aqui) -->
      <aside v-if="railVisible && !railCollapsed" class="w-crud-rail">
        <WButton
          v-if="canCreate"
          v-tooltip.left="'Novo'"
          icon-only
          icon="pi pi-plus"
          aria-label="Novo"
          @click="crud.openCreateDialog()"
        />
        <div v-if="canCreate && effectiveRowActions.length" class="w-crud-rail-sep" />
        <template v-for="action in effectiveRowActions" :key="action.action">
          <WButton
            v-if="!railRow || isActionVisible(action, railRow)"
            v-tooltip.left="action.disabledReason ? actionHint(action, railRow) : action.tooltip"
            icon-only
            :icon="action.icon"
            :aria-label="actionHint(action, railRow)"
            :title="action.disabledReason ? actionHint(action, railRow) : undefined"
            :variant="action.severity === 'danger' ? 'danger' : 'ghost'"
            :disabled="!railRow || isActionDisabled(action, railRow)"
            @click="railRow && handleRowAction(action, railRow)"
          />
        </template>
        <slot name="rail-actions" :selected="railRow" :crud="crud" />
        <div
          v-if="
            (canCreate || effectiveRowActions.length || $slots['rail-actions']) &&
            (showPrint || exportCsv)
          "
          class="w-crud-rail-sep"
        />
        <WButton
          v-if="showPrint"
          v-tooltip.left="'Imprimir'"
          variant="ghost"
          icon-only
          icon="pi pi-print"
          aria-label="Imprimir"
          :disabled="!railRow"
          @click="railPrint"
        />
        <WButton
          v-if="exportCsv"
          v-tooltip.left="csvLabel"
          variant="ghost"
          icon-only
          icon="pi pi-download"
          :aria-label="csvLabel"
          :loading="exporting"
          @click="doExportCsv"
        />
      </aside>
    </div>
    <!-- /.w-crud-content -->

    <!-- Context menu -->
    <WMenu v-if="contextMenu" ref="cm" mode="context" :items="contextMenuItems" />
    <!-- Menu ⋮ do trilho recolhido (celular) -->
    <WMenu v-if="railCollapsed" ref="railMenuRef" :items="railMenuItems" />

    <!-- Drawer de filtros (celular): o mesmo bloco da toolbar, ancorado no pane da aba -->
    <Drawer
      v-if="filtersCollapsed"
      v-model:visible="filtersOpen"
      position="bottom"
      header="Filtros"
      :append-to="tabHost?.hostEl.value ?? 'body'"
      class="w-crud-filters-drawer"
    >
      <div class="w-crud-filters-drawer__body">
        <WCrudFilters
          :crud="crud"
          :columns="filterableColumns"
          :param-of="fParam"
          :on-text="onTextFilter"
        >
          <slot name="toolbar-filters" />
        </WCrudFilters>
      </div>
    </Drawer>

    <!-- Form Dialog -->
    <slot name="form-dialog" :crud="crud" :dialog-width="dialogWidth">
      <WCrudFormDialog
        :visible="crud.dialogVisible.value"
        :title="crud.dialogTitle.value"
        :fields="crud.config.form"
        :form-data="crud.formData"
        :errors="crud.fieldErrors"
        :is-editing="crud.isEditing.value"
        :saving="crud.saving.value"
        :disabled="crud.viewMode?.value ?? false"
        :width="dialogWidth"
        :form-container="formContainer ?? crud.config.formContainer"
        :form-columns="formColumns ?? crud.config.formColumns"
        :keyboard-nav="crud.config.keyboardNav"
        :aside-width="asideWidth"
        @update:visible="
          (v) => {
            crud.dialogVisible.value = v
            if (!v) crud.editingItem.value = null
          }
        "
        @update:field="(field, val, auto) => crud.setFormField(field, val, auto)"
        @save="saveAndFlash"
      >
        <template
          v-for="field in crud.config.form.filter((f) => $slots[`field-${f.field}`])"
          :key="field.field"
          #[`field-${field.field}`]="scope"
        >
          <slot :name="`field-${field.field}`" v-bind="scope" />
        </template>
        <!-- Os slots do form dialog que a tela também pode preencher: upload próprio
             de um campo `image`, conteúdo depois dos campos e o painel lateral. Só
             são repassados quando a tela os fornece — `#aside` vazio ligaria o layout
             de duas colunas sem nada dentro. -->
        <template
          v-for="field in crud.config.form.filter((f) => f.type === 'image')"
          :key="`img-${field.field}`"
          #[`image-${field.field}`]="scope"
        >
          <slot :name="`image-${field.field}`" v-bind="scope" />
        </template>
        <template v-if="$slots['after-fields']" #after-fields="scope">
          <slot name="after-fields" v-bind="scope" />
        </template>
        <template v-if="$slots.aside" #aside="scope">
          <slot name="aside" v-bind="scope" />
        </template>
      </WCrudFormDialog>
    </slot>

    <!-- Diálogo de exclusão próprio: renderizado só quando o consumidor fornece
         o slot `delete-message` (permite conteúdo rico por registro). -->
    <Dialog
      v-if="$slots['delete-message']"
      v-model:visible="deleteDialogVisible"
      :append-to="tabHost?.hostEl.value ?? 'body'"
      header="Confirmar Exclusão"
      modal
      :draggable="false"
      class="w-crud-delete-dialog"
    >
      <slot name="delete-message" :item="deleteTarget" />
      <template #footer>
        <WButton
          variant="ghost"
          label="Cancelar"
          :disabled="deleting"
          @click="deleteDialogVisible = false"
        />
        <WButton
          variant="danger"
          label="Excluir"
          icon="pi pi-trash"
          :loading="deleting"
          @click="onConfirmDelete"
        />
      </template>
    </Dialog>
  </div>
</template>
