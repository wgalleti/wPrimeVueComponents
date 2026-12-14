import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'wPrimeVue Components',
  description: 'Biblioteca de componentes Vue 3 + PrimeVue 4 para CRUDs e formulários',
  base: '/wPrimeVueComponents/',
  // docs/features/ guarda relatórios e planos internos (SDD) — não vai para o site.
  srcExclude: ['features/**'],

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/wPrimeVueComponents/logo.svg' }],
  ],

  themeConfig: {
    logo: '/logo.svg',

    nav: [
      { text: 'Guia', link: '/guide/getting-started' },
      { text: 'Componentes', link: '/components/w-crud-view' },
      { text: 'Composables', link: '/composables/use-crud-manager' },
      { text: 'CSS', link: '/css/classes' },
      // Sub-site publicado junto (scripts/merge-site.mjs); fora do router do VitePress.
      { text: 'Playground', link: '/wPrimeVueComponents/playground/', target: '_blank' },
    ],

    sidebar: [
      {
        text: 'Introducao',
        items: [
          { text: 'O que e?', link: '/guide/what-is' },
          { text: 'Primeiros Passos', link: '/guide/getting-started' },
          { text: 'Plugin', link: '/guide/plugin' },
          { text: 'Migração entre versões', link: '/migration' },
          { text: 'API gRPC (Connect)', link: '/guide/grpc-connect' },
          { text: 'Playground local', link: '/guide/playground' },
          { text: 'Visual (fluent e preset)', link: '/guide/visual' },
        ],
      },
      {
        text: 'Componentes',
        items: [
          {
            text: 'CRUD',
            items: [
              { text: 'WCrudView', link: '/components/w-crud-view' },
              { text: 'WCrudFormDialog', link: '/components/w-crud-form-dialog' },
              { text: 'WCrudColumnRenderer', link: '/components/w-crud-column-renderer' },
              { text: 'WCrudSubview', link: '/components/w-crud-subview' },
              { text: 'WEditableTable', link: '/components/w-editable-table' },
            ],
          },
          {
            text: 'Formulário',
            items: [
              { text: 'WAutoCompleteFK', link: '/components/w-auto-complete-fk' },
              { text: 'WFormRenderer', link: '/components/w-form-renderer' },
              { text: 'WFormSection', link: '/components/w-form-section' },
              { text: 'WImageCropper', link: '/components/w-image-cropper' },
              { text: 'WMarkdownEditor', link: '/components/w-markdown-editor' },
              { text: 'WDatePicker', link: '/components/w-date-picker' },
              { text: 'WDateRange', link: '/components/w-date-range' },
              { text: 'WFileUpload', link: '/components/w-file-upload' },
              { text: 'WMoneyInput', link: '/components/w-money-input' },
              { text: 'WTransferList', link: '/components/w-transfer-list' },
              { text: 'WTreeSelect', link: '/components/w-tree-select' },
            ],
          },
          {
            text: 'Layout',
            items: [
              { text: 'WActionBar', link: '/components/w-action-bar' },
              { text: 'WPageHeader', link: '/components/w-page-header' },
              { text: 'WSectionAccordion / WSectionPanel', link: '/components/w-section-accordion' },
              { text: 'WSectionHeader', link: '/components/w-section-header' },
              { text: 'WDetailHeader', link: '/components/w-detail-header' },
            ],
          },
          {
            text: 'UI',
            items: [
              { text: 'WAttentionList', link: '/components/w-attention-list' },
              { text: 'WAvatar', link: '/components/w-avatar' },
              { text: 'WButton', link: '/components/w-button' },
              { text: 'WCalendarGrid', link: '/components/w-calendar-grid' },
              { text: 'WChart', link: '/components/w-chart' },
              { text: 'WCheckList', link: '/components/w-check-list' },
              { text: 'WCommandPalette', link: '/components/w-command-palette' },
              { text: 'WCountUp', link: '/components/w-count-up' },
              { text: 'WDialog', link: '/components/w-dialog' },
              { text: 'WDock', link: '/components/w-dock' },
              { text: 'WEmptyState', link: '/components/w-empty-state' },
              { text: 'WFlipCard', link: '/components/w-flip-card' },
              { text: 'WFrequencyDots', link: '/components/w-frequency-dots' },
              { text: 'WGroupedSelectList', link: '/components/w-grouped-select-list' },
              { text: 'WInfoCard', link: '/components/w-info-card' },
              { text: 'WInlineCell', link: '/components/w-inline-cell' },
              { text: 'WKanbanBoard', link: '/components/w-kanban-board' },
              { text: 'WKpiCard', link: '/components/w-kpi-card' },
              { text: 'WKpiGrid', link: '/components/w-kpi-grid' },
              { text: 'WLoader', link: '/components/w-loader' },
              { text: 'WMapSelect', link: '/components/w-map-select' },
              { text: 'WMeter', link: '/components/w-meter' },
              { text: 'WMarkdownView', link: '/components/w-markdown-view' },
              { text: 'WMarkdownToc', link: '/components/w-markdown-toc' },
              { text: 'WMenu', link: '/components/w-menu' },
              { text: 'WProgressFlow', link: '/components/w-progress-flow' },
              { text: 'WProgress', link: '/components/w-progress' },
              { text: 'WNotice', link: '/components/w-notice' },
              { text: 'WOccupancyRing', link: '/components/w-occupancy-ring' },
              { text: 'WPermissionMatrix', link: '/components/w-permission-matrix' },
              { text: 'WPopover', link: '/components/w-popover' },
              { text: 'WQuestionCard', link: '/components/w-question-card' },
              { text: 'WResourceTimeline', link: '/components/w-resource-timeline' },
              { text: 'WSegmented', link: '/components/w-segmented' },
              { text: 'WSkeleton', link: '/components/w-skeleton' },
              { text: 'WSplitBar', link: '/components/w-split-bar' },
              { text: 'WStackDialog', link: '/components/w-stack-dialog' },
              { text: 'WStackDrawer', link: '/components/w-stack-drawer' },
              { text: 'WStatusTag', link: '/components/w-status-tag' },
              { text: 'WStepFlow / WStepSection', link: '/components/w-step-flow' },
              { text: 'WTabBar', link: '/components/w-tab-bar' },
              { text: 'WTabNav / WTabViewport', link: '/components/w-tab-nav' },
            ],
          },
        ],
      },
      {
        text: 'Composables',
        items: [
          { text: 'useCrudManager', link: '/composables/use-crud-manager' },
          { text: 'useApi', link: '/composables/use-api' },
          { text: 'useAppToast', link: '/composables/use-app-toast' },
          { text: 'useAppConfirm', link: '/composables/use-app-confirm' },
          { text: 'useApiError', link: '/composables/use-api-error' },
          { text: 'useFormatters', link: '/composables/use-formatters' },
          { text: 'useFormKeyboardNav', link: '/composables/use-form-keyboard-nav' },
          { text: 'useCountUp', link: '/composables/use-count-up' },
          { text: 'useBreakpoint', link: '/composables/use-breakpoint' },
          { text: 'useDelayedLoading', link: '/composables/use-delayed-loading' },
          { text: 'useRouteTabs', link: '/composables/use-route-tabs' },
          { text: 'useUrlParam', link: '/composables/use-url-param' },
          { text: 'usePendingForm', link: '/composables/use-pending-form' },
          { text: 'Versão publicada', link: '/composables/published-version' },
        ],
      },
      {
        text: 'Utilitarios',
        items: [
          { text: 'Field Mapper', link: '/utils/field-mapper' },
          { text: 'Datas', link: '/utils/dates' },
          { text: 'Mascaras', link: '/utils/masks' },
        ],
      },
      {
        text: 'Types',
        items: [
          { text: 'Referencia de Tipos', link: '/types/reference' },
        ],
      },
      {
        text: 'CSS',
        items: [
          { text: 'Classes CSS', link: '/css/classes' },
          { text: 'Movimento', link: '/css/motion' },
        ],
      },
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/wgalleti/wPrimeVueComponents' },
    ],

    search: {
      provider: 'local',
    },

    footer: {
      message: 'Licenca MIT',
      copyright: '2024-present wGalleti',
    },

    outline: {
      level: [2, 3],
      label: 'Nesta pagina',
    },
  },
})
