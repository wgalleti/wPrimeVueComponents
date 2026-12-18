// @vitest-environment jsdom
//
// Cobre o nome acessível dos botões só-ícone (toolbar, ações de linha, rail).
// Tooltip do PrimeVue não vira nome — cada um precisa de `aria-label`.
import { readFileSync } from 'node:fs'
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import dayjs from 'dayjs'
import PrimeVue from 'primevue/config'
import Tooltip from 'primevue/tooltip'
import WCrudView from './WCrudView.vue'
import WCrudFormDialog from './WCrudFormDialog.vue'
import { useCrudManager } from '@/composables/useCrudManager'
import { W_DATA_PROVIDER_KEY, W_CONFIG_KEY } from '@/types/plugin'
import type { DataProvider } from '@/types/dataProvider'
import type { CrudManagerConfig } from '@/types/manager'
import { resetWarnOnce } from '@/utils/warnOnce'

vi.mock('@/composables/useAppToast', () => ({
  useAppToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warn: vi.fn() }),
}))
vi.mock('@/composables/useAppConfirm', () => ({
  useAppConfirm: () => ({ confirmDelete: vi.fn(), confirmAction: vi.fn() }),
}))

beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  }
})

type Linha = Record<string, unknown>

function montar(
  config: Partial<CrudManagerConfig<Linha>> = {},
  props: Record<string, unknown> = {},
  extraProvider: Partial<DataProvider> = {},
  slots: Record<string, () => unknown> = {},
) {
  const provider: Partial<DataProvider> = {
    list: vi.fn().mockResolvedValue({
      data: [{ id: 1, nome: 'Soja', ativo: true }],
      page: 1,
      page_size: 20,
      rows: 1,
    }),
    ...extraProvider,
  }
  const Host = defineComponent({
    setup() {
      const crud = useCrudManager<Linha>({
        endpoint: '/itens',
        columns: [{ field: 'nome', header: 'Nome' }],
        form: [{ field: 'nome', label: 'Nome', type: 'text' }],
        ...config,
      })
      return () => h(WCrudView, { crud, title: 'Itens', ...props }, slots)
    },
  })
  return mount(Host, {
    attachTo: document.body,
    global: {
      plugins: [PrimeVue],
      directives: { tooltip: Tooltip },
      provide: {
        [W_DATA_PROVIDER_KEY as symbol]: provider as DataProvider,
        [W_CONFIG_KEY as symbol]: {
          defaultPageSize: 20,
          dateFormat: 'DD/MM/YYYY',
          dateTimeFormat: 'DD/MM/YYYY HH:mm',
          locale: 'pt-BR',
          currency: 'BRL',
        },
      },
      stubs: { teleport: true },
    },
  })
}

/** Botões só-ícone (sem texto visível) que ficaram sem nome acessível. */
function semNome(root: Element): string[] {
  return Array.from(root.querySelectorAll('button'))
    .filter((b) => !b.textContent?.trim())
    .filter((b) => !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby'))
    .map((b) => b.className)
}

describe('WCrudView — nome acessível dos botões só-ícone', () => {
  it('toolbar (colunas, exportar, tabela/cards) e ações de linha têm aria-label', async () => {
    const w = montar(
      {},
      { exportCsv: true, csvScope: 'page', persistState: 'teste', views: ['table', 'cards'] },
    )
    await flushPromises()
    await w.vm.$nextTick()
    expect(semNome(w.element)).toEqual([])
    expect(w.find('[aria-label="Editar"]').exists()).toBe(true)
    expect(w.find('[aria-label="Duplicar"]').exists()).toBe(true)
    expect(w.find('[aria-label="Excluir"]').exists()).toBe(true)
    expect(w.find('[aria-label="Colunas"]').exists()).toBe(true)
    expect(w.find('[aria-label="Exportar página (CSV)"]').exists()).toBe(true)
    expect(w.find('[aria-label="Ver como tabela"]').attributes('aria-pressed')).toBe('true')
    expect(w.find('[aria-label="Ver como cards"]').attributes('aria-pressed')).toBe('false')
    expect(w.find('input[aria-label="Buscar"]').exists()).toBe(true)
    w.unmount()
  })

  it('rail: novo, ações (desabilitadas sem seleção), imprimir e exportar têm nome', async () => {
    const w = montar({}, { actionRail: true, showPrint: true, exportCsv: true, csvScope: 'all' })
    await flushPromises()
    await w.vm.$nextTick()
    const rail = w.find('.w-crud-rail')
    expect(semNome(rail.element)).toEqual([])
    expect(rail.find('[aria-label="Novo"]').exists()).toBe(true)
    expect(rail.find('[aria-label="Imprimir"]').attributes('disabled')).toBeDefined()
    expect(rail.find('[aria-label="Editar"]').attributes('disabled')).toBeDefined()
    expect(rail.find('[aria-label="Exportar tudo (CSV)"]').exists()).toBe(true)
    w.unmount()
  })

  it('action customizada sem tooltip usa o identificador como nome', async () => {
    const w = montar({
      rowActions: [
        { action: 'baixar', icon: 'pi pi-download', tooltip: 'Baixar' },
        { action: 'x', icon: 'pi pi-star' },
      ],
    })
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('[aria-label="Baixar"]').exists()).toBe(true)
    expect(w.find('[aria-label="x"]').exists()).toBe(true)
    w.unmount()
  })
})

describe('WCrudView — trilho vira menu ⋮ no celular', () => {
  function janelaCelular(celular: boolean) {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: celular && query.startsWith('(max-width: 599'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )
  }
  afterEach(() => vi.unstubAllGlobals())

  it('no celular: sem trilho lateral; ⋮ ao lado da busca e o exportar sai da toolbar', async () => {
    janelaCelular(true)
    const w = montar({}, { exportCsv: true, csvScope: 'page' })
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.w-crud-rail').exists()).toBe(false)
    expect(w.find('.w-crud').classes()).toContain('w-crud--rail-menu')
    const linha = w.find('.w-crud-search-row')
    expect(linha.find('input[aria-label="Buscar"]').exists()).toBe(true)
    expect(linha.find('[aria-label="Ações"]').exists()).toBe(true)
    expect(w.find('.w-crud-toolbar-end [aria-label="Exportar página (CSV)"]').exists()).toBe(false)
    w.unmount()
  })

  it('na mesa, ou com railMenu="never", o trilho fica na lateral', async () => {
    janelaCelular(false)
    const mesa = montar({}, { exportCsv: true })
    await flushPromises()
    expect(mesa.find('.w-crud-rail').exists()).toBe(true)
    expect(mesa.find('[aria-label="Ações"]').exists()).toBe(false)
    mesa.unmount()

    janelaCelular(true)
    const nunca = montar({}, { exportCsv: true, railMenu: 'never' })
    await flushPromises()
    expect(nunca.find('.w-crud-rail').exists()).toBe(true)
    nunca.unmount()
  })
})

describe('WCrudView — somente leitura', () => {
  const vazio = {
    list: vi.fn().mockResolvedValue({ data: [], page: 1, page_size: 20, rows: 0 }),
  }
  const leitura = { form: undefined, canCreate: false, canEdit: false, canDelete: false }

  it('sem ação nenhuma (nem CSV), não renderiza o trilho; o vazio não convida a criar', async () => {
    const w = montar(leitura, { exportCsv: false }, vazio)
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.w-crud-rail').exists()).toBe(false)
    expect(w.find('.w-crud-content--rail').exists()).toBe(false)
    expect(w.find('.w-crud-empty-text').text()).toBe('Tente ajustar sua busca')
    w.unmount()
  })

  it('com rowActions, o trilho volta; podendo criar, o vazio convida a criar', async () => {
    const w = montar(
      { ...leitura, rowActions: [{ action: 'abrir', icon: 'pi pi-eye', tooltip: 'Abrir' }] },
      {},
      vazio,
    )
    await flushPromises()
    expect(w.find('.w-crud-rail').exists()).toBe(true)
    w.unmount()
    const c = montar({}, {}, vazio)
    await flushPromises()
    await c.vm.$nextTick()
    expect(c.find('.w-crud-empty-text').text()).toBe(
      'Tente ajustar sua busca ou crie um novo registro',
    )
    c.unmount()
  })
})

describe('WCrudView — linhas compostas (opt-in)', () => {
  // dia local, como o componente compara; toISOString() dá o dia em UTC e falha à noite em UTC-3
  const ontem = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
  const colunas = [
    { field: 'nome', header: 'Nome', type: 'identity' as const, secondary: 'email' },
    {
      field: 'feitas',
      header: 'Etapas',
      type: 'progress' as const,
      progress: (r: Record<string, unknown>) => ({ of: r.feitas as number, total: 4 }),
    },
    { field: 'prazo', header: 'Prazo', type: 'relative' as const, dueDate: true },
    { field: 'valor', header: 'Valor', type: 'currency' as const, secondary: () => 'à vista' },
  ]
  const linha = { id: 1, nome: 'Ana Souza', email: 'ana@x.com', feitas: 1, prazo: ontem, valor: 10 }
  const composto = { columns: colunas, transformItems: () => [linha] }

  it('sem `composed` nem tipos novos nada muda', async () => {
    const w = montar()
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.w-crud--composed').exists()).toBe(false)
    expect(w.find('.w-cell-secondary').exists()).toBe(false)
    w.unmount()
  })

  it('identity: iniciais sem imagem, segunda linha abafada; `composed` marca a raiz', async () => {
    const w = montar(composto, { composed: true })
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.w-crud--composed').exists()).toBe(true)
    const id = w.find('.w-cell-identity')
    expect(id.find('.w-cell-avatar').text()).toBe('AS')
    expect(id.find('.w-cell-identity__primary').text()).toBe('Ana Souza')
    expect(id.find('.w-cell-secondary').text()).toBe('ana@x.com')
    w.unmount()
  })

  it('progress: barra com a porcentagem e rótulo de/total', async () => {
    const w = montar(composto, { composed: true })
    await flushPromises()
    await w.vm.$nextTick()
    const bar = w.find('.w-cell-progress')
    expect(bar.find('[role="progressbar"]').attributes('aria-valuenow')).toBe('25')
    expect(bar.find('.w-cell-progress__fill').attributes('style')).toContain('--w-progress: 25%')
    expect(bar.find('.w-cell-progress__label').text()).toBe('1/4')
    w.unmount()
  })

  it('relative: texto relativo, data exata oculta na linha e vermelho quando venceu', async () => {
    const w = montar(composto, { composed: true })
    await flushPromises()
    await w.vm.$nextTick()
    const rel = w.find('.w-cell-relative')
    expect(rel.text()).toContain('há')
    const [a, m, d] = ontem.split('-')
    expect(rel.find('.w-cell-relative__exact').text()).toBe(`${d}/${m}/${a}`)
    expect(rel.classes()).toContain('w-cell-relative--due')
    w.unmount()
  })

  it('secondary vale em tipo simples (currency) sem mudar o valor', async () => {
    const w = montar(composto, { composed: true })
    await flushPromises()
    await w.vm.$nextTick()
    const td = w.findAll('.p-datatable-tbody td').find((c) => c.find('.w-cell-number').exists())!
    expect(td.find('.w-cell-number').text()).toContain('10,00')
    expect(td.find('.w-cell-secondary').text()).toBe('à vista')
    w.unmount()
  })
})

describe('WCrudView — contagem total junto ao título', () => {
  it('mostra o total do filtro ao lado do título, com aria-live', async () => {
    const w = montar()
    await flushPromises()
    await w.vm.$nextTick()
    const count = w.find('.w-crud-title-row .w-crud-count')
    expect(count.exists()).toBe(true)
    expect(count.text()).toBe('1 registro')
    expect(count.attributes('aria-live')).toBe('polite')
    expect(w.find('.w-crud-toolbar .w-crud-count').exists()).toBe(false)
    w.unmount()
  })

  it('sem header a contagem vai para a toolbar; hideCount desliga', async () => {
    const w = montar({}, { showHeader: false })
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.w-crud-toolbar .w-crud-count').text()).toBe('1 registro')

    const w2 = montar({}, { hideCount: true })
    await flushPromises()
    await w2.vm.$nextTick()
    expect(w2.find('.w-crud-count').exists()).toBe(false)
    w.unmount()
    w2.unmount()
  })

  it('paginador em pt-BR: "{first}–{last} de {totalRecords}"', async () => {
    const w = montar()
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.p-paginator-current').text()).toBe('1–1 de 1')
    w.unmount()
  })

  it('total aproximado (extras.count_aproximado) vira "10.000+" no paginador e na contagem', async () => {
    const w = montar(
      {},
      { showHeader: false },
      {
        list: vi.fn().mockResolvedValue({
          data: [{ id: 1, nome: 'Soja', ativo: true }],
          page: 1,
          page_size: 20,
          rows: 10000,
          extras: { count_aproximado: true },
        }),
      },
    )
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.p-paginator-current').text()).toBe('1–20 de 10.000+')
    expect(w.find('.w-crud-toolbar .w-crud-count').text()).toBe('10.000+ registros')
    w.unmount()
  })
})

describe('WCrudView — motivo da ação bloqueada na linha', () => {
  it('disabledReason vira aria-label e title do botão desabilitado; sem bloqueio fica o tooltip', async () => {
    const w = montar(
      {
        rowActions: [
          {
            action: 'desativar',
            icon: 'pi pi-ban',
            tooltip: 'Desativar acesso',
            disabled: (r) => r.id === 1,
            disabledReason: (r) =>
              r.id === 1 ? 'Você não pode desativar o próprio acesso' : undefined,
          },
        ],
      },
      { actionRail: false },
      {
        list: vi.fn().mockResolvedValue({
          data: [
            { id: 1, nome: 'Eu' },
            { id: 2, nome: 'Outro' },
          ],
          page: 1,
          page_size: 20,
          rows: 2,
        }),
      },
    )
    await flushPromises()
    await w.vm.$nextTick()
    const botoes = w.findAll('button').filter((b) => b.find('.pi-ban').exists())
    expect(botoes).toHaveLength(2)
    expect(botoes[0].attributes('disabled')).toBeDefined()
    expect(botoes[0].attributes('aria-label')).toBe(
      'Desativar acesso: Você não pode desativar o próprio acesso',
    )
    expect(botoes[0].attributes('title')).toBe(
      'Desativar acesso: Você não pode desativar o próprio acesso',
    )
    expect(botoes[1].attributes('aria-label')).toBe('Desativar acesso')
    w.unmount()
  })
})

describe('WCrudView — filtros de coluna moram na toolbar do grid', () => {
  const colunas = [
    { field: 'nome', header: 'Nome' },
    {
      field: 'status',
      header: 'Situação',
      filter: { type: 'select' as const, options: [{ label: 'Ativo', value: 'A' }] },
    },
    { field: 'ativo', header: 'Ativo', filter: { type: 'boolean' as const, param: 'is_ativo' } },
  ]

  it('tabela: filtros declarativos ficam na toolbar, ao lado da busca; nada fora dela', async () => {
    const w = montar({ columns: colunas })
    await flushPromises()
    await w.vm.$nextTick()
    const toolbar = w.find('.p-datatable-header .w-crud-toolbar-start')
    expect(toolbar.exists()).toBe(true)
    expect(toolbar.find('input[aria-label="Buscar"]').exists()).toBe(true)
    expect(toolbar.find('[aria-label="Situação"]').exists()).toBe(true)
    expect(toolbar.find('[aria-label="Ativo"]').exists()).toBe(true)
    expect(w.find('.w-crud-filters').exists()).toBe(false)
    // Fora do cabeçalho da tabela não há nenhum controle de filtro.
    expect(w.findAll('[aria-label="Situação"]')).toHaveLength(1)
    w.unmount()
  })

  it('cards: a mesma toolbar carrega os filtros', async () => {
    const w = montar({ columns: colunas }, { viewToggle: true, defaultView: 'cards' })
    await flushPromises()
    await w.vm.$nextTick()
    const toolbar = w.find('.w-crud-toolbar--standalone .w-crud-toolbar-start')
    expect(toolbar.exists()).toBe(true)
    expect(toolbar.find('[aria-label="Situação"]').exists()).toBe(true)
    expect(toolbar.find('input[aria-label="Buscar"]').exists()).toBe(true)
    w.unmount()
  })

  it('"Limpar filtros" aparece na toolbar só com filtro ativo', async () => {
    const w = montar({ columns: colunas })
    await flushPromises()
    await w.vm.$nextTick()
    const limpar = () =>
      w.findAll('.w-crud-toolbar-start button').find((b) => b.text() === 'Limpar filtros')
    expect(limpar()).toBeUndefined()
    const crud = w.findComponent(WCrudView).props('crud') as {
      setColumnFilter: (k: string, v: unknown) => void
      columnFilters: Record<string, unknown>
    }
    crud.setColumnFilter('is_ativo', true)
    await flushPromises()
    await w.vm.$nextTick()
    expect(limpar()).toBeDefined()
    await limpar()!.trigger('click')
    await flushPromises()
    expect(crud.columnFilters.is_ativo).toBeUndefined()
    expect(limpar()).toBeUndefined()
    w.unmount()
  })
})

describe('WCrudView — slots do form dialog repassados pela tela', () => {
  function montarComSlots(
    slots: Record<string, () => unknown>,
    props: Record<string, unknown> = {},
  ) {
    const provider: Partial<DataProvider> = {
      list: vi.fn().mockResolvedValue({ data: [], page: 1, page_size: 20, rows: 0 }),
    }
    let crudRef: ReturnType<typeof useCrudManager<Linha>> | null = null
    const Host = defineComponent({
      setup() {
        const crud = useCrudManager<Linha>({
          endpoint: '/itens',
          columns: [{ field: 'nome', header: 'Nome' }],
          form: [
            { field: 'nome', label: 'Nome', type: 'text' },
            { field: 'foto', label: 'Foto', type: 'image' },
          ],
        })
        crudRef = crud
        return () => h(WCrudView, { crud, title: 'Itens', ...props }, slots)
      },
    })
    const w = mount(Host, {
      attachTo: document.body,
      global: {
        plugins: [PrimeVue],
        directives: { tooltip: Tooltip },
        provide: {
          [W_DATA_PROVIDER_KEY as symbol]: provider as DataProvider,
          [W_CONFIG_KEY as symbol]: { defaultPageSize: 20, locale: 'pt-BR', currency: 'BRL' },
        },
        stubs: { teleport: true },
      },
    })
    return { w, crud: crudRef! }
  }

  it('sem #aside o form do dialog fica em uma coluna', async () => {
    const { w, crud } = montarComSlots({})
    await flushPromises()
    crud.openCreateDialog()
    await w.vm.$nextTick()
    const form = w.find('form.w-crud-form')
    expect(form.exists()).toBe(true)
    expect(form.classes()).not.toContain('w-crud-form--with-aside')
    // Campo `image` sem slot próprio cai no upload padrão da suíte.
    expect(form.find('[role="group"] .w-imgcropper').exists()).toBe(true)
    w.unmount()
  })

  it('#image-<campo>, #after-fields e #aside chegam ao dialog, com a largura do painel', async () => {
    const { w, crud } = montarComSlots(
      {
        'image-foto': () => h('p', { class: 'upload-proprio' }, 'meu upload'),
        'after-fields': () => h('p', { class: 'previa' }, 'prévia'),
        aside: () => h('p', { class: 'painel' }, 'lateral'),
      },
      { asideWidth: '18rem' },
    )
    await flushPromises()
    crud.openCreateDialog()
    await w.vm.$nextTick()
    const form = w.find('form.w-crud-form')
    expect(form.classes()).toContain('w-crud-form--with-aside')
    expect((form.element as HTMLElement).style.getPropertyValue('--w-form-aside')).toBe('18rem')
    expect(form.find('.w-crud-form-main .upload-proprio').text()).toBe('meu upload')
    expect(form.find('.w-crud-form-main .previa').text()).toBe('prévia')
    expect(form.find('.w-crud-form-aside .painel').text()).toBe('lateral')
    w.unmount()
  })
})

describe('WCrudView — formContainer', () => {
  async function abrir(config: Partial<CrudManagerConfig<Linha>>, props: Record<string, unknown>) {
    const w = montar(config, props)
    await flushPromises()
    const crudView = w.findComponent(WCrudView)
    ;(crudView.props('crud') as { openCreateDialog: () => void }).openCreateDialog()
    await w.vm.$nextTick()
    await w.vm.$nextTick()
    return w
  }

  it('padrão abre o Dialog', async () => {
    const w = await abrir({}, {})
    expect(w.find('.p-dialog.w-crud-form-dialog').exists()).toBe(true)
    expect(w.find('.p-drawer').exists()).toBe(false)
    w.unmount()
  })

  it('prop formContainer="drawer" abre a gaveta', async () => {
    const w = await abrir({}, { formContainer: 'drawer' })
    expect(w.find('.p-drawer.w-crud-form-drawer form.w-crud-form').exists()).toBe(true)
    expect(w.find('.p-dialog').exists()).toBe(false)
    w.unmount()
  })

  it('config.formContainer vale quando a prop não vem', async () => {
    const w = await abrir({ formContainer: 'drawer' }, {})
    expect(w.find('.p-drawer.w-crud-form-drawer').exists()).toBe(true)
    w.unmount()
  })
})

describe('WCrudView — card pela largura da área da listagem', () => {
  type Callback = (entries: { target?: Element; contentRect: { width: number } }[]) => void
  let callbacks: Callback[] = []
  const desconectados = vi.fn()

  function instalarResizeObserver() {
    callbacks = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: Callback) {
          callbacks.push(cb)
        }
        observe() {}
        disconnect() {
          desconectados()
        }
      },
    )
    vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => {
      fn(0)
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', () => {})
  }

  async function largura(px: number) {
    for (const cb of callbacks) cb([{ contentRect: { width: px } }])
    await nextTick()
  }

  async function pronto(config = {}, props = {}) {
    const w = montar(config, props)
    await flushPromises()
    await nextTick()
    return w
  }

  const emCard = (w: ReturnType<typeof montar>) => w.find('.w-crud-cards-wrap').exists()
  const temAlternador = (w: ReturnType<typeof montar>) => w.find('.w-crud-view-toggle').exists()

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('área abaixo de 840px vira card sem alternador; acima, tabela com alternador', async () => {
    instalarResizeObserver()
    const w = await pronto()
    await largura(700)
    expect(emCard(w)).toBe(true)
    expect(temAlternador(w)).toBe(false)
    await largura(900)
    expect(emCard(w)).toBe(false)
    expect(temAlternador(w)).toBe(true)
    w.unmount()
  })

  it('a janela não decide: matchMedia estreito com área larga continua tabela', async () => {
    instalarResizeObserver()
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )
    const w = await pronto()
    await largura(900)
    expect(emCard(w)).toBe(false)
    w.unmount()
  })

  it('largura 0 (aba escondida) mantém o modo que estava', async () => {
    instalarResizeObserver()
    const w = await pronto()
    await largura(700)
    await largura(0)
    expect(emCard(w)).toBe(true)
    w.unmount()
  })

  // Decisão de produto: o piso não força card. Acima de 840 é tabela, que rola.
  it('acima de 840 com colunas que não cabem continua tabela, com piso para rolar', async () => {
    instalarResizeObserver()
    const w = await pronto({
      columns: [
        { field: 'nome', header: 'Nome' },
        { field: 'a', header: 'A', style: 'width: 40rem' },
      ],
    })
    await largura(900)
    expect(emCard(w)).toBe(false)
    expect(w.find('.w-crud-probe').exists()).toBe(false)
    expect(w.find('table').attributes('style')).toContain(
      '--w-crud-min: calc(var(--w-col-title-min) + 40rem)',
    )
    w.unmount()
  })

  it('volta para a tabela só com folga acima de 840 (sem oscilar na borda)', async () => {
    instalarResizeObserver()
    const w = await pronto()
    await largura(839)
    expect(emCard(w)).toBe(true)
    await largura(855)
    expect(emCard(w)).toBe(true)
    await largura(870)
    expect(emCard(w)).toBe(false)
    await largura(845)
    expect(emCard(w)).toBe(false)
    await largura(839)
    expect(emCard(w)).toBe(true)
    w.unmount()
  })

  // A área monta 2px estreita (barra lateral assentando) e cresce para 842: o card
  // da montagem não foi troca do observer, então não ganha folga e volta à tabela.
  it('card da montagem não ganha folga: área que cresce para 842 vira tabela', async () => {
    instalarResizeObserver()
    const original = HTMLElement.prototype.getBoundingClientRect
    HTMLElement.prototype.getBoundingClientRect = function () {
      const width = this.classList.contains('w-crud-content-main') ? 838 : 0
      return { width } as DOMRect
    }
    try {
      const w = await pronto()
      expect(emCard(w)).toBe(true)
      await largura(842)
      expect(emCard(w)).toBe(false)
      w.unmount()
    } finally {
      HTMLElement.prototype.getBoundingClientRect = original
    }
  })

  it('a preferência guardada sobrevive ao card forçado', async () => {
    instalarResizeObserver()
    localStorage.setItem('wcrud:view:itens', 'table')
    const w = await pronto({}, { persistState: 'itens' })
    await largura(700)
    expect(emCard(w)).toBe(true)
    expect(localStorage.getItem('wcrud:view:itens')).toBe('table')
    await largura(900)
    expect(emCard(w)).toBe(false)
    w.unmount()
  })

  // `fit`: lista embutida — só o piso da tabela decide, sem a régua de 840.
  describe('cardMode fit', () => {
    async function piso(w: ReturnType<typeof montar>, px: number) {
      const target = w.find('.w-crud-probe > div').element
      for (const cb of callbacks) cb([{ target, contentRect: { width: px } }])
      await nextTick()
    }

    it('área de 700 com colunas que cabem (piso 500) continua tabela com alternador', async () => {
      instalarResizeObserver()
      const w = await pronto({}, { cardMode: 'fit' })
      expect(w.find('.w-crud-probe').exists()).toBe(true)
      await piso(w, 500)
      await largura(700)
      expect(emCard(w)).toBe(false)
      expect(temAlternador(w)).toBe(true)
      w.unmount()
    })

    it('área abaixo do piso vira card sem alternador; volta à tabela com folga', async () => {
      instalarResizeObserver()
      const w = await pronto({}, { cardMode: 'fit' })
      await piso(w, 500)
      await largura(400)
      expect(emCard(w)).toBe(true)
      expect(temAlternador(w)).toBe(false)
      await largura(510)
      expect(emCard(w)).toBe(true)
      await largura(530)
      expect(emCard(w)).toBe(false)
      w.unmount()
    })

    it('piso desconhecido (0) nunca força card', async () => {
      instalarResizeObserver()
      const w = await pronto({}, { cardMode: 'fit' })
      await largura(300)
      expect(emCard(w)).toBe(false)
      w.unmount()
    })

    it('a sonda tem a largura do piso da tabela', async () => {
      instalarResizeObserver()
      const w = await pronto(
        {
          columns: [
            { field: 'nome', header: 'Nome' },
            { field: 'a', header: 'A', style: 'width: 40rem' },
          ],
        },
        { cardMode: 'fit' },
      )
      expect(w.find('.w-crud-probe > div').attributes('style')).toContain(
        'width: calc(var(--w-col-title-min) + 40rem)',
      )
      w.unmount()
    })
  })

  it('cardMode never ignora a largura e mantém o alternador', async () => {
    instalarResizeObserver()
    const w = await pronto({}, { cardMode: 'never' })
    await largura(500)
    expect(emCard(w)).toBe(false)
    expect(temAlternador(w)).toBe(true)
    expect(w.find('table').attributes('style')).toContain('--w-crud-min')
    w.unmount()
  })

  it('cardMode always é card mesmo largo, sem alternador', async () => {
    instalarResizeObserver()
    const w = await pronto({}, { cardMode: 'always' })
    await largura(1400)
    expect(emCard(w)).toBe(true)
    expect(temAlternador(w)).toBe(false)
    w.unmount()
  })

  it('no card, os registros são itens de uma lista nomeada pelo título', async () => {
    instalarResizeObserver()
    const w = await pronto({}, { cardMode: 'always' })
    const lista = w.find('[role="list"]')
    expect(lista.attributes('aria-label')).toBe('Itens')
    const itens = lista.findAll('[role="listitem"]')
    expect(itens).toHaveLength(1)
    expect(itens[0].text()).toContain('Soja')
    w.unmount()
  })

  it('desconecta o observer ao desmontar', async () => {
    instalarResizeObserver()
    desconectados.mockClear()
    const w = await pronto()
    w.unmount()
    expect(desconectados).toHaveBeenCalled()
  })

  it('sem ResizeObserver (SSR, jsdom) fica a tabela', async () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const w = await pronto()
    expect(emCard(w)).toBe(false)
    w.unmount()
  })
})

describe('WCrudView — piso da tabela', () => {
  const colunas = [
    { field: 'codigo', header: 'Código', style: 'width: 8rem' },
    { field: 'nome', header: 'Nome' },
    { field: 'grupo', header: 'Grupo' },
    { field: 'motivo', header: 'Motivo', style: 'min-width: 20rem; width: 9rem' },
  ]

  async function pronto(config = {}, props = {}) {
    const w = montar({ columns: colunas, ...config }, props)
    await flushPromises()
    await w.vm.$nextTick()
    return w
  }

  it('o título é a primeira coluna sem largura: piso próprio e classe na tabela', async () => {
    const w = await pronto()
    expect(w.find('table').attributes('style')).toContain(
      '--w-crud-min: calc(8rem + var(--w-col-title-min) + var(--w-col-min) + 20rem)',
    )
    const titulos = w.findAll('th.w-crud-col-title')
    expect(titulos).toHaveLength(1)
    expect(titulos[0].text()).toContain('Nome')
    w.unmount()
  })

  it('a classe da coluna chega ao Column como string, sem aviso de tipo do Vue', async () => {
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const w = await pronto()
    const deClasse = aviso.mock.calls.filter(([m]) => /headerClass|bodyClass/.test(String(m)))
    expect(deClasse).toEqual([])
    aviso.mockRestore()
    w.unmount()
  })

  it('sem nenhuma coluna fluida o título é a primeira, com o maior entre o token e a declarada', async () => {
    const w = await pronto({
      columns: [{ field: 'codigo', header: 'Código', style: 'width: 8rem' }],
    })
    expect(w.find('table').attributes('style')).toContain(
      '--w-crud-min: calc(max(var(--w-col-title-min), 8rem))',
    )
    w.unmount()
  })

  it('seleção múltipla e coluna de ações (sem rail) entram no piso', async () => {
    const w = await pronto(
      { columns: [{ field: 'nome', header: 'Nome' }], selectionMode: 'multiple' },
      { actionRail: false },
    )
    expect(w.find('table').attributes('style')).toContain(
      '--w-crud-min: calc(var(--w-col-narrow) + var(--w-col-title-min) + 8.5rem)',
    )
    w.unmount()
  })

  it('o piso segue as colunas visíveis (coluna oculta pelo seletor sai do piso)', async () => {
    localStorage.setItem('wcrud:cols:itens', JSON.stringify({ hidden: ['grupo'] }))
    const w = await pronto({}, { persistState: 'itens' })
    expect(w.find('table').attributes('style')).toContain(
      '--w-crud-min: calc(8rem + var(--w-col-title-min) + 20rem)',
    )
    localStorage.clear()
    w.unmount()
  })
})

describe('WCrudView — clique na linha (row-click + openOnRowClick)', () => {
  async function pronto(config: Partial<CrudManagerConfig<Linha>> = {}, props = {}) {
    const w = montar(config, props)
    await flushPromises()
    await nextTick()
    return w
  }
  const view = (w: ReturnType<typeof montar>) => w.findComponent(WCrudView)
  const aberto = (w: ReturnType<typeof montar>) =>
    (view(w).props('crud') as { dialogVisible: { value: boolean } }).dialogVisible.value
  const cliques = (w: ReturnType<typeof montar>) => view(w).emitted('row-click') ?? []
  const celula = (w: ReturnType<typeof montar>) =>
    w.find('tbody tr td:not([data-p-selection-column="true"])')

  afterEach(() => {
    document.body.innerHTML = ''
    localStorage.clear()
  })

  describe('tabela', () => {
    it('default: emite row-click com a linha e não abre', async () => {
      const w = await pronto()
      await celula(w).trigger('click')
      expect(cliques(w)).toEqual([[{ id: 1, nome: 'Soja', ativo: true }]])
      expect(aberto(w)).toBe(false)
    })

    it('openOnRowClick: o clique simples abre a edição', async () => {
      const w = await pronto({ openOnRowClick: true })
      await celula(w).trigger('click')
      await flushPromises()
      expect(cliques(w)).toHaveLength(1)
      expect(aberto(w)).toBe(true)
    })

    it('openOnRowClick respeita canEdit: false', async () => {
      const w = await pronto({ openOnRowClick: true, canEdit: false })
      await celula(w).trigger('click')
      expect(cliques(w)).toHaveLength(1)
      expect(aberto(w)).toBe(false)
    })

    it('clique em botão de ação da linha não emite nem abre pelo clique na linha', async () => {
      const w = await pronto({ openOnRowClick: true }, { actionRail: false })
      const botao = w.find('tbody tr button[aria-label="Excluir"]')
      expect(botao.exists()).toBe(true)
      await botao.trigger('click')
      expect(cliques(w)).toHaveLength(0)
      expect(aberto(w)).toBe(false)
    })

    it('seleção múltipla: checkbox e sua célula marcam sem abrir', async () => {
      const w = await pronto({ openOnRowClick: true, selectionMode: 'multiple' })
      const crud = view(w).props('crud') as { selectedItems: { value: unknown[] } }
      await w.find('tbody tr td[data-p-selection-column="true"]').trigger('click')
      expect(cliques(w)).toHaveLength(0)
      expect(aberto(w)).toBe(false)
      await w.find('tbody tr td[data-p-selection-column="true"] input').trigger('change')
      await nextTick()
      expect(crud.selectedItems.value).toHaveLength(1)
      expect(cliques(w)).toHaveLength(0)
      expect(aberto(w)).toBe(false)
    })

    it('Enter na linha abre; Espaço só seleciona', async () => {
      const w = await pronto({ openOnRowClick: true })
      const tr = w.find('tbody tr')
      await tr.trigger('keydown', { code: 'Space', key: ' ' })
      expect(cliques(w)).toHaveLength(0)
      expect(aberto(w)).toBe(false)
      await tr.trigger('keydown', { code: 'Enter', key: 'Enter' })
      await flushPromises()
      expect(cliques(w)).toHaveLength(1)
      expect(aberto(w)).toBe(true)
    })

    it('editMode cell: clique fora da célula editável emite mas não abre', async () => {
      const w = montar({
        openOnRowClick: true,
        editMode: 'cell',
        columns: [
          { field: 'nome', header: 'Nome' },
          { field: 'ativo', header: 'Ativo' },
        ],
      })
      await flushPromises()
      await nextTick()
      const editavel = w.find('tbody tr td[data-p-editable-column="true"]')
      expect(editavel.exists()).toBe(true)
      await w.find('tbody tr td:not([data-p-editable-column="true"])').trigger('click')
      expect(cliques(w)).toHaveLength(1)
      expect(aberto(w)).toBe(false)
    })

    describe('trilho de ações age sobre a linha ativa', () => {
      const handler = vi.fn()
      const acao = { action: 'ficha', icon: 'pi pi-id-card', tooltip: 'Abrir ficha', handler }
      const botao = (w: ReturnType<typeof montar>) =>
        w.find('.w-crud-rail button[aria-label="Abrir ficha"]')
      const linha = { id: 1, nome: 'Soja', ativo: true }

      it('sem multiselect: clicar na célula ativa a linha e habilita o trilho', async () => {
        handler.mockClear()
        const w = await pronto({ rowActions: [acao] })
        expect(botao(w).attributes('disabled')).toBeDefined()
        await celula(w).trigger('click')
        await nextTick()
        expect(botao(w).attributes('disabled')).toBeUndefined()
        await botao(w).trigger('click')
        expect(handler).toHaveBeenCalledWith(linha)
      })

      it('recarga: o trilho passa a ler a cópia nova da linha ativa', async () => {
        const desativar = {
          action: 'desativar',
          icon: 'pi pi-ban',
          tooltip: 'Desativar',
          visible: (r: Linha) => r.ativo === true,
        }
        const reativar = {
          action: 'reativar',
          icon: 'pi pi-replay',
          tooltip: 'Reativar',
          visible: (r: Linha) => r.ativo === false,
        }
        const w = await pronto({ rowActions: [desativar, reativar] })
        await celula(w).trigger('click')
        await nextTick()
        expect(w.find('.w-crud-rail [aria-label="Desativar"]').exists()).toBe(true)
        const crud = view(w).props('crud') as { items: { value: Linha[] } }
        crud.items.value = [{ id: 1, nome: 'Soja', ativo: false }] // o que o refresh() devolve
        await nextTick()
        await nextTick()
        expect(w.find('.w-crud-rail [aria-label="Reativar"]').exists()).toBe(true)
        expect(w.find('.w-crud-rail [aria-label="Desativar"]').exists()).toBe(false)
        crud.items.value = [{ id: 2, nome: 'Milho', ativo: true }] // a linha saiu da lista
        await nextTick()
        await nextTick()
        expect(w.find('.w-crud-rail [aria-label="Desativar"]').attributes('disabled')).toBeDefined()
      })

      it('multiselect: clique fora do checkbox ativa a linha sem marcar o checkbox', async () => {
        handler.mockClear()
        const w = await pronto({ rowActions: [acao], selectionMode: 'multiple' })
        const crud = view(w).props('crud') as { selectedItems: { value: unknown[] } }
        expect(botao(w).attributes('disabled')).toBeDefined()
        await celula(w).trigger('click')
        await nextTick()
        expect(crud.selectedItems.value).toHaveLength(0)
        expect(botao(w).attributes('disabled')).toBeUndefined()
        await botao(w).trigger('click')
        expect(handler).toHaveBeenCalledWith(linha)
      })

      it('multiselect: marcar a caixa tira a linha ativa e o alvo vira o item marcado', async () => {
        handler.mockClear()
        const milho = { id: 2, nome: 'Milho', ativo: true }
        const list = vi.fn().mockResolvedValue({
          data: [linha, milho],
          page: 1,
          page_size: 20,
          rows: 2,
        }) as unknown as DataProvider['list']
        const w = montar({ rowActions: [acao], selectionMode: 'multiple' }, {}, { list })
        await flushPromises()
        await nextTick()
        // Linha 1 ativa (clique, ou botão direito), depois a caixa da linha 2 marcada.
        await celula(w).trigger('click')
        await nextTick()
        const caixas = w.findAll('tbody tr td[data-p-selection-column="true"] input')
        await caixas[1].trigger('change')
        await nextTick()
        await botao(w).trigger('click')
        expect(handler).toHaveBeenCalledWith(milho)
        expect(w.findAll('tbody tr.p-datatable-row-selected')).toHaveLength(0)
      })

      it('multiselect: sem linha ativa, exatamente 1 item marcado vira o alvo', async () => {
        handler.mockClear()
        const w = await pronto({ rowActions: [acao], selectionMode: 'multiple' })
        await w.find('tbody tr td[data-p-selection-column="true"] input').trigger('change')
        await nextTick()
        expect(botao(w).attributes('disabled')).toBeUndefined()
        await botao(w).trigger('click')
        expect(handler).toHaveBeenCalledWith(linha)
      })
    })

    it('fetchDetailOnEdit: dois cliques seguidos buscam o detalhe uma vez só', async () => {
      // GET pendente até os dois cliques: o diálogo só abre quando ele resolve.
      let resolver: (v: unknown) => void = () => {}
      const get = vi.fn(() => new Promise((r) => (resolver = r))) as unknown as DataProvider['get']
      const w = montar({ openOnRowClick: true, fetchDetailOnEdit: true }, {}, { get })
      await flushPromises()
      await nextTick()
      await celula(w).trigger('click')
      await celula(w).trigger('click')
      expect(get).toHaveBeenCalledTimes(1)
      resolver({ data: { id: 1, nome: 'Soja', ativo: true } })
      await flushPromises()
      expect(aberto(w)).toBe(true)
    })
  })

  describe('cards', () => {
    const card = (w: ReturnType<typeof montar>) => w.find('.w-crud-card')

    it('default: clique seleciona e emite sem abrir; duplo clique abre', async () => {
      const w = await pronto({}, { defaultView: 'cards', actionRail: false })
      expect(card(w).exists()).toBe(true)
      await card(w).trigger('click')
      expect(cliques(w)).toEqual([[{ id: 1, nome: 'Soja', ativo: true }]])
      expect(card(w).classes()).toContain('w-crud-card--selected')
      expect(aberto(w)).toBe(false)
      await card(w).trigger('dblclick')
      await flushPromises()
      expect(aberto(w)).toBe(true)
    })

    it('mostra todas as colunas visíveis (sem teto de 4) e, com cardFields, só as primeiras', async () => {
      const columns = ['a', 'b', 'c', 'd', 'e', 'f'].map((field) => ({ field, header: field }))
      const w = await pronto({ columns }, { defaultView: 'cards', actionRail: false })
      expect(card(w).findAll('.w-crud-card-row')).toHaveLength(6)
      w.unmount()
      const w2 = await pronto({ columns }, { defaultView: 'cards', cardFields: 2 })
      expect(w2.find('.w-crud-card').findAll('.w-crud-card-row')).toHaveLength(2)
      w2.unmount()
    })

    it('seleção múltipla: o card traz a caixa de seleção que marca e desmarca a linha', async () => {
      const w = await pronto({ selectionMode: 'multiple' }, { defaultView: 'cards' })
      const caixa = () => card(w).find('.w-crud-card-select input[type="checkbox"]')
      expect(caixa().exists()).toBe(true)
      await caixa().setValue(true)
      expect(card(w).classes()).toContain('w-crud-card--selected')
      const crud = w.findComponent(WCrudView).props('crud') as {
        selectedItems: { value: unknown[] }
      }
      expect(crud.selectedItems.value).toHaveLength(1)
      await caixa().setValue(false)
      expect(crud.selectedItems.value).toHaveLength(0)
      expect(cliques(w)).toHaveLength(0)
      w.unmount()
    })

    it('sem seleção múltipla não há caixa no card', async () => {
      const w = await pronto({}, { defaultView: 'cards' })
      expect(card(w).find('.w-crud-card-select').exists()).toBe(false)
      w.unmount()
    })

    it('openOnRowClick: o clique simples abre a edição', async () => {
      const w = await pronto({ openOnRowClick: true }, { defaultView: 'cards' })
      await card(w).find('.w-crud-card-body').trigger('click')
      await flushPromises()
      expect(cliques(w)).toHaveLength(1)
      expect(aberto(w)).toBe(true)
    })

    it('clique em botão de ação do card não emite nem abre', async () => {
      const w = await pronto({ openOnRowClick: true }, { defaultView: 'cards', actionRail: false })
      const botao = card(w).find('button[aria-label="Excluir"]')
      expect(botao.exists()).toBe(true)
      await botao.trigger('click')
      expect(cliques(w)).toHaveLength(0)
      expect(aberto(w)).toBe(false)
    })
  })
})

describe('WCrudView — groupBy', () => {
  const linhas: Linha[] = [
    { id: 1, nome: 'Safras', modulo: 'Agro' },
    { id: 2, nome: 'Usuários', modulo: 'Administração' },
    { id: 3, nome: 'Talhões', modulo: 'Agro' },
  ]
  const config = { transformItems: () => linhas }
  const cabecalhos = (w: ReturnType<typeof montar>) =>
    w.findAll('.p-datatable-row-group-header').map((c) => c.find('.w-crud-group-label').text())
  const linhasDeDados = (w: ReturnType<typeof montar>) =>
    w.findAll('tbody tr:not(.p-datatable-row-group-header)').map((l) => l.findAll('td')[0].text())

  it('junta as linhas do grupo na ordem da primeira aparição', async () => {
    const w = montar(config, { groupBy: 'modulo' })
    await flushPromises()
    expect(cabecalhos(w)).toEqual(['Agro', 'Administração'])
    expect(linhasDeDados(w)).toEqual(['Safras', 'Talhões', 'Usuários'])
    expect(w.find('.p-datatable-row-group-header td').attributes('colspan')).toBe('1')
    w.unmount()
  })

  it('aceita função, groupLabel e os slots do grupo', async () => {
    const w = montar(config, {
      groupBy: (item: Linha) => String(item.modulo).toUpperCase(),
      groupLabel: (chave: string, itens: Linha[]) => `${chave} (${itens.length})`,
    })
    await flushPromises()
    expect(cabecalhos(w)).toEqual(['AGRO (2)', 'ADMINISTRAÇÃO (1)'])
    w.unmount()
  })

  it('recolher um grupo esconde as linhas e avisa pelo v-model', async () => {
    const atualizar = vi.fn()
    const w = montar(config, { groupBy: 'modulo', 'onUpdate:collapsedGroups': atualizar })
    await flushPromises()
    await w.find('.p-datatable-row-group-header button').trigger('click')
    expect(atualizar).toHaveBeenLastCalledWith(['Agro'])
    expect(linhasDeDados(w)).toEqual(['Usuários'])
    w.unmount()
  })

  it('recolhe e expande todos pela toolbar', async () => {
    const w = montar(config, { groupBy: 'modulo' })
    await flushPromises()
    await w.find('button[aria-label="Recolher grupos"]').trigger('click')
    expect(linhasDeDados(w)).toEqual([])
    await w.find('button[aria-label="Expandir grupos"]').trigger('click')
    expect(linhasDeDados(w)).toHaveLength(3)
    w.unmount()
  })

  it('agrupa também nos cards', async () => {
    const w = montar(config, { groupBy: 'modulo', cardMode: 'always' })
    await flushPromises()
    expect(w.findAll('.w-crud-group-label').map((c) => c.text())).toEqual(['Agro', 'Administração'])
    expect(w.findAll('[role="listitem"]')).toHaveLength(3)
    await w.find('button[aria-label="Recolher Agro"]').trigger('click')
    expect(w.findAll('[role="listitem"]')).toHaveLength(1)
    w.unmount()
  })

  it('sem groupBy não desenha grupos nem os botões', async () => {
    const w = montar(config)
    await flushPromises()
    expect(w.find('.p-datatable-row-group-header').exists()).toBe(false)
    expect(w.find('button[aria-label="Recolher grupos"]').exists()).toBe(false)
    expect(linhasDeDados(w)).toEqual(['Safras', 'Usuários', 'Talhões'])
    w.unmount()
  })
})

describe('WCrudView — chegada suave', () => {
  it('carregamento lento: esqueleto só depois do delay; rápido nunca mostra', async () => {
    vi.useFakeTimers()
    let liberar!: (v: unknown) => void
    const w = montar(
      {},
      { loadingDelay: 150 },
      { list: vi.fn().mockReturnValue(new Promise((r) => (liberar = r))) },
    )
    await nextTick()
    expect(w.find('.w-skeleton').exists() && w.find('.w-skeleton').isVisible()).toBe(false)
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(w.find('.w-skeleton').isVisible()).toBe(true)
    liberar({ data: [{ id: 1, nome: 'Soja' }], page: 1, page_size: 20, rows: 1 })
    await flushPromises()
    expect(w.find('.w-skeleton').exists()).toBe(false)
    w.unmount()
    vi.useRealTimers()
  })

  it('skeleton=false volta ao loading do DataTable', async () => {
    const w = montar(
      {},
      { skeleton: false },
      { list: vi.fn().mockReturnValue(new Promise(() => {})) },
    )
    await nextTick()
    expect(w.find('.p-datatable-mask').exists()).toBe(true)
    expect(w.find('.w-skeleton').exists()).toBe(false)
    w.unmount()
  })

  it('recarregar com linhas visíveis mantém o indicador do DataTable', async () => {
    let liberar!: (v: unknown) => void
    const lista = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: 1, nome: 'Soja' }], page: 1, page_size: 20, rows: 1 })
      .mockReturnValueOnce(new Promise((r) => (liberar = r)))
    const w = montar({}, {}, { list: lista })
    await flushPromises()
    w.findComponent(WCrudView).props('crud').refresh()
    await nextTick()
    expect(w.find('.p-datatable-mask').exists()).toBe(true)
    liberar({ data: [], page: 1, page_size: 20, rows: 0 })
    await flushPromises()
    w.unmount()
  })
})

describe('WCrudView — severity de status em ação', () => {
  it('avisa uma vez por ação em DEV e mantém o mapeamento (danger vermelho, o resto ghost/primary)', async () => {
    resetWarnOnce()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const w = montar({
      rowActions: [
        { action: 'ok', icon: 'pi pi-check', tooltip: 'Ok', severity: 'success' },
        { action: 'del', icon: 'pi pi-trash', tooltip: 'Del', severity: 'danger' },
      ],
    })
    await flushPromises()
    montar({ rowActions: [{ action: 'ok', icon: 'pi pi-check', severity: 'success' }] })
    await flushPromises()
    const avisos = warn.mock.calls.filter((c) => String(c[0]).includes('"ok"'))
    expect(avisos).toHaveLength(1)
    expect(warn.mock.calls.some((c) => String(c[0]).includes('"del"'))).toBe(false)
    expect(w.find('[aria-label="Ok"]').classes()).toContain('w-button--ghost')
    expect(w.find('[aria-label="Del"]').classes()).toContain('w-button--danger')
    warn.mockRestore()
    w.unmount()
  })
})

describe('WCrudView — cabeçalho quebra linha (CSS)', () => {
  // jsdom não calcula layout: confere as regras em crud.css (modelo: .w-page-header).
  const css = readFileSync('src/assets/crud.css', 'utf8')
  const regra = (seletor: string) =>
    css.match(new RegExp(`\\n${seletor.replace(/\./g, '\\.')} \\{([^}]*)\\}`))?.[1] ?? ''

  it('o cabeçalho quebra, o bloco de título tem base própria e as ações não ficam rígidas', () => {
    expect(regra('.w-crud-header')).toContain('flex-wrap: wrap')
    expect(regra('.w-crud-header-content')).toMatch(/flex: 1 1 16rem/)
    expect(regra('.w-crud-header-content')).toMatch(/min-width: 0/)
    expect(regra('.w-crud-header-actions')).toContain('flex-wrap: wrap')
    expect(regra('.w-crud-header-actions')).not.toContain('flex-shrink: 0')
  })
})

describe('WCrudView — filtros num drawer no celular', () => {
  function janelaCelular(celular: boolean) {
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: celular && query.startsWith('(max-width: 599'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    )
  }
  afterEach(() => vi.unstubAllGlobals())

  const slotFiltros = { 'toolbar-filters': () => h('span', { class: 'meu-filtro' }, 'Período') }
  const configFiltro = {
    columns: [{ field: 'nome', header: 'Nome', filter: { type: 'text' as const } }],
  }

  it('no celular: filtros saem da toolbar; botão "Filtros" abre o drawer com o slot', async () => {
    janelaCelular(true)
    const w = montar({}, {}, {}, slotFiltros)
    await flushPromises()
    await w.vm.$nextTick()
    expect(w.find('.w-crud-toolbar .meu-filtro').exists()).toBe(false)
    const botao = w.find('[aria-label="Filtros"]')
    expect(botao.exists()).toBe(true)
    expect(w.find('.w-crud-search-row [aria-label="Filtros"]').exists()).toBe(true)
    expect(w.find('.w-crud-filters-btn__count').exists()).toBe(false)
    expect(w.find('.meu-filtro').exists()).toBe(false)

    await botao.trigger('click')
    await flushPromises()
    const drawer = w.find('.w-crud-filters-drawer')
    expect(drawer.exists()).toBe(true)
    expect(drawer.find('.meu-filtro').text()).toBe('Período')
    w.unmount()
  })

  it('contador = filtros ativos (mesma fonte do "Limpar filtros"); limpar mora no drawer', async () => {
    janelaCelular(true)
    const w = montar(configFiltro, {}, {}, slotFiltros)
    await flushPromises()
    const crud = w.findComponent(WCrudView).props('crud') as ReturnType<typeof useCrudManager>
    crud.setColumnFilter('nome', 'soja')
    crud.setColumnFilter('periodo', '2026-01')
    await flushPromises()
    expect(w.find('.w-crud-filters-btn__count').text()).toBe('2')
    expect(w.find('.w-crud-toolbar [aria-label="Nome"]').exists()).toBe(false)

    await w.find('[aria-label="Filtros"]').trigger('click')
    await flushPromises()
    const drawer = w.find('.w-crud-filters-drawer')
    expect(drawer.find('input[aria-label="Nome"]').exists()).toBe(true)
    const limpar = drawer.findAll('button').find((b) => b.text() === 'Limpar filtros')
    expect(limpar).toBeTruthy()
    await limpar?.trigger('click')
    await flushPromises()
    expect(w.find('.w-crud-filters-btn__count').exists()).toBe(false)
    w.unmount()
  })

  it('na mesa nada muda: filtros na toolbar e sem botão "Filtros"', async () => {
    janelaCelular(false)
    const w = montar(configFiltro, {}, {}, slotFiltros)
    await flushPromises()
    expect(w.find('.w-crud-toolbar .meu-filtro').exists()).toBe(true)
    expect(w.find('.w-crud-toolbar [aria-label="Nome"]').exists()).toBe(true)
    expect(w.find('[aria-label="Filtros"]').exists()).toBe(false)
    expect(w.find('.w-crud-filters-drawer').exists()).toBe(false)
    w.unmount()
  })

  it('filtersDrawer="never" mantém os filtros na toolbar também no celular', async () => {
    janelaCelular(true)
    const w = montar({}, { filtersDrawer: 'never' }, {}, slotFiltros)
    await flushPromises()
    expect(w.find('.w-crud-toolbar .meu-filtro').exists()).toBe(true)
    expect(w.find('[aria-label="Filtros"]').exists()).toBe(false)
    w.unmount()
  })

  it('sem filtro nenhum não aparece botão no celular', async () => {
    janelaCelular(true)
    const w = montar()
    await flushPromises()
    expect(w.find('[aria-label="Filtros"]').exists()).toBe(false)
    w.unmount()
  })
})

describe('WCrudView — título do card por ColumnDef.card', () => {
  const colunas = [
    { field: 'id', header: 'Id' },
    { field: 'nome', header: 'Nome', card: 'title' as const },
    { field: 'status', header: 'Status' },
  ]
  const provider = {
    list: vi.fn().mockResolvedValue({
      data: [{ id: 12603, nome: 'Conta Soja', status: 'Aberta' }],
      page: 1,
      page_size: 20,
      rows: 1,
    }),
  }
  const titulo = (w: ReturnType<typeof montar>) => w.find('.w-crud-card-row--title')

  it('card: "title" na 2ª coluna vira o título e sai do corpo', async () => {
    const w = montar({ columns: colunas }, { defaultView: 'cards' }, provider)
    await flushPromises()
    expect(titulo(w).text()).toBe('Conta Soja')
    const rotulos = w.findAll('.w-crud-card-label').map((l) => l.text())
    expect(rotulos).toEqual(['Id', 'Status'])
    w.unmount()
  })

  it('sem card: "title" segue a 1ª coluna visível', async () => {
    const w = montar(
      { columns: colunas.map(({ field, header }) => ({ field, header })) },
      { defaultView: 'cards' },
      provider,
    )
    await flushPromises()
    expect(titulo(w).text()).toBe('12603')
    w.unmount()
  })

  it('coluna card: "title" oculta não vira título', async () => {
    const w = montar(
      { columns: colunas.map((c) => (c.card ? { ...c, visible: false } : c)) },
      { defaultView: 'cards' },
      provider,
    )
    await flushPromises()
    expect(titulo(w).text()).toBe('12603')
    w.unmount()
  })

  it('a tabela da mesa não muda: ordem das colunas segue a do schema', async () => {
    const w = montar({ columns: colunas }, {}, provider)
    await flushPromises()
    const cabecalhos = w.findAll('th').map((t) => t.text())
    expect(cabecalhos.indexOf('Id')).toBeLessThan(cabecalhos.indexOf('Nome'))
    w.unmount()
  })
})

describe('WCrudView — loader de marca (opt-in)', () => {
  const comLoader = { loader: { src: '/marca.gif', delay: 200, minDuration: 0 } }
  const pendente = () => ({ list: vi.fn().mockReturnValue(new Promise(() => {})) })

  function montarComLoader(
    props: Record<string, unknown>,
    provider: Partial<DataProvider>,
    config: Record<string, unknown> = comLoader,
  ) {
    const Host = defineComponent({
      setup() {
        const crud = useCrudManager<Linha>({
          endpoint: '/itens',
          columns: [{ field: 'nome', header: 'Nome' }],
          form: [{ field: 'nome', label: 'Nome', type: 'text' }],
        })
        return () => h(WCrudView, { crud, title: 'Itens', ...props })
      },
    })
    return mount(Host, {
      attachTo: document.body,
      global: {
        plugins: [PrimeVue],
        directives: { tooltip: Tooltip },
        provide: {
          [W_DATA_PROVIDER_KEY as symbol]: provider as DataProvider,
          [W_CONFIG_KEY as symbol]: { defaultPageSize: 20, locale: 'pt-BR', ...config },
        },
        stubs: { teleport: true },
      },
    })
  }

  afterEach(() => vi.useRealTimers())

  it('sem loader na configuração: esqueleto de hoje, sem WLoader', async () => {
    vi.useFakeTimers()
    const w = montar({}, { loadingDelay: 150 }, pendente())
    await nextTick()
    vi.advanceTimersByTime(150)
    await nextTick()
    expect(w.find('.w-skeleton').isVisible()).toBe(true)
    expect(w.find('.w-loader').exists()).toBe(false)
    expect(w.find('.w-crud-loader').exists()).toBe(false)
    w.unmount()
  })

  for (const [nome, props] of [
    ['tabela', {}],
    ['cartões', { defaultView: 'cards' }],
  ] as const) {
    it(`com loader (${nome}): sem esqueleto, WLoader só depois do atraso da configuração`, async () => {
      vi.useFakeTimers()
      const w = montarComLoader({ loadingDelay: 10, ...props }, pendente())
      await nextTick()
      expect(w.find('.w-crud-loader').exists()).toBe(true)
      expect(w.find('.w-loader').exists()).toBe(false)
      vi.advanceTimersByTime(199)
      await nextTick()
      expect(w.find('.w-loader').exists()).toBe(false)
      vi.advanceTimersByTime(1)
      await nextTick()
      expect(w.find('.w-loader').exists()).toBe(true)
      expect(w.find('.w-skeleton').exists()).toBe(false)
      w.unmount()
    })
  }

  it('recarga com linhas: a máscara do DataTable traz o WLoader no lugar do spinner', async () => {
    const lista = vi
      .fn()
      .mockResolvedValueOnce({ data: [{ id: 1, nome: 'Soja' }], page: 1, page_size: 20, rows: 1 })
      .mockReturnValueOnce(new Promise(() => {}))
    const w = montarComLoader({}, { list: lista })
    await flushPromises()
    w.findComponent(WCrudView).props('crud').refresh()
    await nextTick()
    const mascara = w.find('.p-datatable-mask')
    expect(mascara.classes()).toContain('w-crud-mask')
    expect(mascara.find('.w-loader').exists()).toBe(true)
    expect(mascara.find('.p-datatable-loading-icon').exists()).toBe(false)
    w.unmount()
  })

  it('skeleton=false continua desligando o esqueleto e o loader da primeira carga', async () => {
    const w = montarComLoader({ skeleton: false }, pendente())
    await nextTick()
    expect(w.find('.w-crud-loader').exists()).toBe(false)
    expect(w.find('.w-skeleton').exists()).toBe(false)
    w.unmount()
  })
})

describe('WCrudView — realce da linha salva', () => {
  it('depois do save a linha recebe w-row--flash e perde a classe em seguida', async () => {
    vi.useFakeTimers()
    try {
      const update = vi.fn().mockResolvedValue({ data: { id: 1, nome: 'Soja 2', ativo: true } })
      const w = montar({ fetchDetailOnEdit: false }, {}, { update })
      await flushPromises()
      const crud = w.findComponent(WCrudView).props('crud') as {
        openEditDialog: (r: Linha) => void
        setFormField: (f: string, v: unknown) => void
      }
      crud.openEditDialog({ id: 1, nome: 'Soja', ativo: true })
      await flushPromises()
      crud.setFormField('nome', 'Soja 2')
      expect(w.find('tr.w-row--flash').exists()).toBe(false)
      w.findComponent(WCrudFormDialog).vm.$emit('save')
      await flushPromises()
      expect(update).toHaveBeenCalled()
      expect(w.find('tr.w-row--flash').exists()).toBe(true)
      await vi.advanceTimersByTimeAsync(500)
      await nextTick()
      expect(w.find('tr.w-row--flash').exists()).toBe(false)
      w.unmount()
    } finally {
      vi.useRealTimers()
    }
  })

  it('no modo cartão, depois do save o cartão do registro recebe w-crud-card--flash e perde em seguida', async () => {
    vi.useFakeTimers()
    try {
      const update = vi.fn().mockResolvedValue({ data: { id: 1, nome: 'Soja 2', ativo: true } })
      const w = montar({ fetchDetailOnEdit: false }, { defaultView: 'cards' }, { update })
      await flushPromises()
      const crud = w.findComponent(WCrudView).props('crud') as {
        openEditDialog: (r: Linha) => void
        setFormField: (f: string, v: unknown) => void
      }
      crud.openEditDialog({ id: 1, nome: 'Soja', ativo: true })
      await flushPromises()
      crud.setFormField('nome', 'Soja 2')
      expect(w.find('.w-crud-card--flash').exists()).toBe(false)
      w.findComponent(WCrudFormDialog).vm.$emit('save')
      await flushPromises()
      expect(w.find('.w-crud-card.w-crud-card--flash').exists()).toBe(true)
      await vi.advanceTimersByTimeAsync(500)
      await nextTick()
      expect(w.find('.w-crud-card--flash').exists()).toBe(false)
      w.unmount()
    } finally {
      vi.useRealTimers()
    }
  })
})
