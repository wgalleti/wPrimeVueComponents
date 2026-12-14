import type { ComputedRef, Ref } from 'vue'
import type { PaginationState, SortState } from './api'
import type { ColumnDef } from './column'
import type { FieldDef } from './field'
import type { RowAction, BulkAction } from './action'
import type { CrudLabels } from './labels'

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export interface CrudManagerConfig<T> {
  endpoint: string
  columns: ColumnDef[]
  /** Campos do formulário. Omitido (`[]`) numa tela somente leitura. */
  form?: FieldDef[]
  /** Nº de colunas do grid do form dialog (default 2). Campos usam `colSpan`
   *  para ocupar frações do grid; grupos podem sobrepor via `fieldGroup.columns`. */
  formColumns?: number
  /** Contêiner do formulário de criar/editar: `'dialog'` (modal centrado, padrão)
   *  ou `'drawer'` (gaveta à direita). A prop `formContainer` do `WCrudView` vence. */
  formContainer?: 'dialog' | 'drawer'
  pk?: string
  pageSize?: number
  searchDebounce?: number
  /** When editing, send only the changed fields (diff) instead of the whole
   *  record. Defaults to `true`. Set `false` to always send the full payload. */
  partialUpdate?: boolean
  /** After a successful create/update, re-fetch the current page so the list
   *  reflects the backend (derived fields, ordering) without losing pagination,
   *  search or filter position. Defaults to `true`. Set `false` to keep the
   *  optimistic in-place update instead. */
  refetchOnSave?: boolean
  /** Antes de abrir o form de editar/visualizar/duplicar, busca o registro
   *  completo (`GET /:pk/`) em vez de usar a linha da lista. Necessário quando o
   *  serializer de list é enxuto (omite campos pesados — ex.: geometria): sem
   *  isso o form abriria com o campo vazio e um save poderia gravar essa
   *  ausência por cima do valor real. Defaults to `false`. */
  fetchDetailOnEdit?: boolean
  /** Modo de edição: 'dialog' (default — abre o form dialog) ou 'cell' (edição
   *  inline por célula, com PATCH só do campo alterado). */
  editMode?: 'cell' | 'dialog'
  /** Navegação por teclado no form dialog: foca o 1º campo ao abrir e o Enter
   *  pula para o próximo campo até o botão salvar (F2 abre a busca em FKs). */
  keyboardNav?: boolean
  canCreate?: boolean
  canEdit?: boolean
  canDelete?: boolean
  rowActions?: RowAction<T>[]
  /** Habilita seleção múltipla na tabela (checkbox + barra de ações em lote). */
  selectionMode?: 'multiple'
  /** Clique simples na linha (tabela) ou no card abre a edição — o mesmo caminho
   *  do duplo clique no card (respeita `canEdit`). Clique em botão, link, campo,
   *  checkbox de seleção, menu ou célula em edição não abre. Na tabela, Enter na
   *  linha focada também abre (linhas só são focáveis com seleção simples, isto é,
   *  `actionRail` ou `contextMenu` ligados e sem `selectionMode: 'multiple'`).
   *  Em `editMode: 'cell'` o clique fica com o editor da célula e não abre.
   *  Default: `false`. */
  openOnRowClick?: boolean
  /** Ações aplicadas ao conjunto selecionado, exibidas na barra de lote. */
  bulkActions?: BulkAction<T>[]
  filterParams?: () => Record<string, unknown>
  /** Pré-processa os dados a cada carga da lista, ANTES de virarem `items`. Recebe
   *  as linhas cruas da API e devolve o que a tela vai renderizar. Ponto único e
   *  reaproveitável para: agrupar (ex.: por NF, com avulsos individuais), enriquecer
   *  com campos derivados, reestruturar, ordenar. Sem ele, `items` = dados crus. */
  transformItems?: (rawItems: T[]) => T[]
  transformPayload?: (
    payload: Record<string, unknown>,
    isEditing: boolean,
  ) => Record<string, unknown>
  createDefaults?: () => Record<string, unknown>
  onAfterSave?: (data: T, isEditing: boolean) => void
  onAfterDelete?: (item: T) => void
  labels?: Partial<CrudLabels>
}

// ---------------------------------------------------------------------------
// Return
// ---------------------------------------------------------------------------

export interface CrudManagerReturn<T> {
  // state
  items: Ref<T[]>
  /** Itens marcados quando `selectionMode: 'multiple'`. */
  selectedItems: Ref<T[]>
  /** Filtros de coluna ativos (param → valor), enviados na requisição de `list`. */
  columnFilters: Record<string, unknown>
  extras: Ref<Record<string, unknown>>
  loading: Ref<boolean>
  saving: Ref<boolean>
  search: Ref<string>
  dialogVisible: Ref<boolean>
  /** Diálogo aberto (fora do modo leitura) com valor diferente do que abriu. */
  isDirty: ComputedRef<boolean>
  editingItem: Ref<T | null>
  formData: Record<string, unknown>
  /** Erros por campo do último save recusado pelo servidor (400); limpo ao abrir o diálogo e ao salvar. */
  fieldErrors: Record<string, string>
  pagination: PaginationState
  sort: SortState

  // computed
  isEditing: ComputedRef<boolean>
  isViewing: ComputedRef<boolean>
  viewMode: Ref<boolean>
  dialogTitle: ComputedRef<string>
  isFirstPage: ComputedRef<boolean>
  isLastPage: ComputedRef<boolean>

  // methods
  init(): Promise<void>
  fetchItems(params?: Record<string, unknown>): Promise<void>
  fetchAll(pageSize?: number): Promise<T[]>
  refresh(): Promise<void>
  setSearch(value: string): void
  onSearch(event: Event): void
  onPage(event: { page: number; rows: number }): void
  onSort(event: { sortField?: string | null; sortOrder?: 1 | -1 | 0 | null }): void
  openCreateDialog(): void
  /** Abrem o form dialog. Síncronos no caminho comum; com `fetchDetailOnEdit`
   *  devolvem a Promise da busca do detail. */
  openEditDialog(item: T): void | Promise<void>
  openViewDialog(item: T): void | Promise<void>
  openDuplicateDialog(item: T): void | Promise<void>
  /** Busca o registro pelo id (`GET /:pk/`), para abrir por link (`?abrir=`). Falha (404,
   *  403, rede) avisa "Registro não encontrado." e devolve `null`. Abrir o resultado não
   *  busca de novo, mesmo com `fetchDetailOnEdit`. */
  fetchById(id: string | number): Promise<T | null>
  save(): Promise<T | null>
  /** Salva um único campo de um item (edição inline por célula) via PATCH. */
  updateField(item: T, field: string, value: unknown): Promise<void>
  confirmDelete(item: T): void
  /** Exclui o item sem o confirm de serviço — para quem controla a própria
   *  confirmação (ex.: WCrudView com o slot `delete-message`). */
  performDelete(item: T): Promise<void>
  /** `automatico`: escrita do próprio formulário (calculado, auto-seleção da FK) — não suja. */
  setFormField(field: string, value: unknown, automatico?: boolean): void
  resetForm(): void
  goToPage(page: number): void
  firstPage(): void
  lastPage(): void
  /** Limpa a seleção múltipla. */
  clearSelection(): void
  /** Define (ou remove, se vazio) um filtro de coluna e recarrega a lista. */
  setColumnFilter(param: string, value: unknown): void
  /** Limpa todos os filtros de coluna e recarrega a lista. */
  clearColumnFilters(): void

  // config
  config: CrudManagerConfig<T> & { form: FieldDef[] }
}
