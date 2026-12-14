// Styles — importar no app: import '@wgalleti/primevue-components/style.css'
// A ordem importa para o cascade: tokens → base → domínios. Tudo vira um só
// `style.css` no build (cssCodeSplit: false).
import './assets/tokens.css'
import './assets/base.css'
import './assets/crud.css'
import './assets/form.css'
import './assets/ui.css'
import './assets/viz.css'
import './assets/tabs.css'
import './assets/markdown.css'
import './assets/motion.css'
import './assets/touch.css'

// Plugin
export { WPrimeVuePlugin } from './plugin'

// Components
export {
  WCrudView,
  WCrudFormDialog,
  WCrudColumnRenderer,
  WEditableTable,
  WCrudSubview,
  WAutoCompleteFK,
  WFormRenderer,
  WDatePicker,
  WDateRange,
  // Estes dois existiam em `./components` mas faltavam neste barrel: quem
  // importava da raiz (o caminho documentado no COMPONENTS.md) não os enxergava.
  WFileUpload,
  WImageCropper,
  WMoneyInput,
  WTransferList,
  WTreeSelect,
  WChart,
  WStatusTag,
  WPageHeader,
  WDetailHeader,
  WEmptyState,
  WInfoCard,
  WKpiCard,
  WKpiGrid,
  WMeter,
  WSectionAccordion,
  WSectionHeader,
  WSectionPanel,
  WFormSection,
  WActionBar,
  WProgressFlow,
  WProgress,
  WLoader,
  WNotice,
  WSegmented,
  WStepFlow,
  WStepSection,
  WAvatar,
  WCheckList,
  WInlineCell,
  WAttentionList,
  WGroupedSelectList,
  WPermissionMatrix,
  WMapSelect,
  WMarkdownView,
  WMarkdownEditor,
  WMarkdownToc,
  WDialog,
  WButton,
  WPopover,
  WMenu,
  WFlipCard,
  WCommandPalette,
  WSkeleton,
  WTabBar,
  WTabNav,
  WTabViewport,
  WKanbanBoard,
  WCalendarGrid,
  WDock,
  WStackDrawer,
  WStackDialog,
  WOccupancyRing,
  WSplitBar,
  WFrequencyDots,
  WCountUp,
  WQuestionCard,
  WResourceTimeline,
} from './components'

// Composables
export {
  useCrudManager,
  useSubviewCrud,
  useApi,
  useAppToast,
  useAppConfirm,
  useApiError,
  extractApiError,
  extractFieldErrors,
  useFormatters,
  useDateInput,
  useRouteTabs,
  useUrlParam,
  useBreakpoint,
  BREAKPOINTS,
  useCountUp,
  useDelayedLoading,
  useLoaderConfig,
  usePendingForm,
  setPendingForm,
  listPendingForms,
  createPublishedVersion,
  installPublishedVersion,
  isChunkError,
  MIN_CHECK_INTERVAL_MS,
  RECENT_READ_MS,
} from './composables'
export type {
  DateValueFormat,
  UseDelayedLoadingOptions,
  UseUrlParamOptions,
  PublishedVersion,
  PublishedVersionDeps,
  InstallPublishedVersionOptions,
  RouteLike,
  RouterLike,
} from './composables'

// Utils
export { filterPaletteItems } from './utils/paletteFilter'
export { formatRadius } from './utils/mapRadius'

// Data providers
export { createAxiosDataProvider, createSupabaseDataProvider } from './data-providers'

// Types
export type {
  PaginatedResponse,
  PaginationState,
  SortState,
  UseApiOptions,
  UseApiReturn,
  ColumnDef,
  ColumnFilter,
  ColumnType,
  TagSeverity,
  FieldDef,
  FkCrudConfig,
  FieldType,
  SelectOption,
  CepAddress,
  CepLookup,
  EditableColumnDef,
  EditableColumnEditor,
  EditableRow,
  PaletteItem,
  ButtonSize,
  ButtonVariant,
  MenuMode,
  CheckListItem,
  CheckListLevel,
  FlipCardLabels,
  FlipCardSlotProps,
  AttentionItem,
  AttentionItemClickEvent,
  AttentionSeverity,
  CrudGroupScope,
  GroupedSelectGroupScope,
  GroupedSelectKey,
  PermissionOperation,
  PermissionRow,
  PermissionValue,
  // TabItem faltava aqui — a doc do WTabBar ensina importar da raiz.
  TabItem,
  RouteTab,
  RouteTabMeta,
  RouteTabRuntime,
  RouteTabsApi,
  TabHostContext,
  UseRouteTabsOptions,
  CalendarEvent,
  CalendarEventState,
  CalendarMoveEvent,
  VizTone,
  SplitSegment,
  FrequencyState,
  TimelineResource,
  TimelineEvent,
  StackDrawerItem,
  QuestionCardTone,
  KanbanColumn,
  KanbanMoveEvent,
  MapSelectFeature,
  MapSelectGeometry,
  MapSelectId,
  MapSelectPoint,
  MapSelectPolygonStyle,
  MapSelectPosition,
  RowAction,
  CrudLabels,
  KpiItem,
  KpiItemClickEvent,
  CrudManagerConfig,
  CrudManagerReturn,
  SubviewCrudConfig,
  SubviewCrudReturn,
  WPluginOptions,
  WPluginConfig,
  WLoaderConfig,
  WLoaderConfigResolved,
  DataProvider,
  DataProviderListParams,
  DataProviderListResponse,
  DataProviderRequestConfig,
  DataProviderResponse,
} from './types'

export type { StatusMapping } from './components/ui/WStatusTag.vue'
export type { SegmentedOption } from './components/ui/WSegmented.vue'
export type { InfoField } from './components/ui/WInfoCard.vue'
export type { StepFlowContext, StepFlowLabels, StepFlowOrientation } from './utils/stepFlow'
export { W_STEP_FLOW_KEY } from './utils/stepFlow'
export type { SectionAccordionContext } from './utils/sectionAccordion'
export { W_SECTION_ACCORDION_KEY } from './utils/sectionAccordion'
export type {
  CreateSupabaseDataProviderOptions,
  SupabaseDataProviderClient,
  SupabaseResourceConfig,
} from './data-providers'

export {
  DEFAULT_CRUD_LABELS,
  W_AXIOS_KEY,
  W_CONFIG_KEY,
  W_DATA_PROVIDER_KEY,
  W_TAB_HOST_KEY,
  useTabHost,
} from './types'

// Utils
export { convertFormRecord, getFieldDefaults, validateFormRecord } from './utils/formRecord'
export type { ApiFieldMeta } from './utils/fieldMapper'
export {
  mapApiFieldToFieldDef,
  mapApiFieldsToFieldDefs,
  mapApiFieldToColumnDef,
  mapApiFieldsToColumnDefs,
} from './utils/fieldMapper'
export type { ChartSelectEvent, ChartTheme, DonutOptionInput, WChartOption } from './utils/chart'
export { buildChartTheme, buildEditorialTheme, buildPrintTheme, donutOption } from './utils/chart'
export type { MeterSeverity } from './utils/meter'
export { meterSeverity } from './utils/meter'
export type { ToCsvOptions } from './utils/csv'
export { toCsv, downloadCsv } from './utils/csv'
export { patchDialogEscapeStack, isTopOverlay, visibleOverlays } from './utils/dialogEscapeStack'
export type {
  TreeSelectId,
  TreeSelectOption,
  TreeSelectNode,
  TreeSelectionKeys,
  TreeSelectionState,
} from './utils/treeSelect'
