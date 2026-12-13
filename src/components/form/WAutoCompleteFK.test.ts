// @vitest-environment jsdom
//
// Cobre o teclado do campo (↓ abre a lista, Enter com texto novo cadastra) e a
// auto-seleção quando a lista tem um registro só. Monta com o AutoComplete real
// do PrimeVue: o que se verifica é a chamada ao provider e o que sai no v-model.
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import Tooltip from 'primevue/tooltip'
import WAutoCompleteFK from './WAutoCompleteFK.vue'
import WCrudFormDialog from '@/components/crud/WCrudFormDialog.vue'
import { W_DATA_PROVIDER_KEY, W_CONFIG_KEY } from '@/types/plugin'
import type { DataProvider } from '@/types/dataProvider'
import type { FieldDef } from '@/types/field'

vi.mock('@/composables/useAppToast', () => ({
  useAppToast: () => ({ success: vi.fn(), error: vi.fn(), info: vi.fn(), warn: vi.fn() }),
}))
vi.mock('@/composables/useAppConfirm', () => ({
  useAppConfirm: () => ({ confirmDelete: (cb: () => unknown) => cb(), confirmAction: vi.fn() }),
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

const campos: FieldDef[] = [
  { field: 'codigo', label: 'Código', type: 'number' },
  { field: 'nome', label: 'Nome', type: 'text' },
]

function lista(data: Linha[], rows = data.length) {
  return { data, page: 1, page_size: 20, rows }
}

function montar(
  props: Record<string, unknown> = {},
  itens: Linha[] = [],
  slots: Record<string, unknown> = {},
) {
  const provider = {
    list: vi.fn().mockResolvedValue(lista(itens)),
    get: vi.fn().mockResolvedValue({ data: null }),
    create: vi.fn().mockImplementation(async (_e: string, payload: Linha) => ({
      data: { id: 99, ...payload },
    })),
    update: vi.fn(),
    delete: vi.fn(),
  }
  const wrapper = mount(WAutoCompleteFK, {
    props: { modelValue: null, endpoint: '/itens', ...props },
    slots: slots as never,
    attachTo: document.body,
    global: {
      plugins: [PrimeVue],
      directives: { tooltip: Tooltip },
      provide: {
        [W_DATA_PROVIDER_KEY as symbol]: provider as unknown as DataProvider,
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
  return { wrapper, provider }
}

const input = (w: ReturnType<typeof montar>['wrapper']) => w.find('input')

/** Digita no campo. Só `input` — o `setValue` do VTU dispara `change` junto, e o
 *  `forceSelection` do PrimeVue descarta texto sem correspondência no `change`
 *  (é o que acontece no blur, não enquanto se digita). */
async function digitar(w: ReturnType<typeof montar>['wrapper'], texto: string) {
  const el = input(w)
  ;(el.element as HTMLInputElement).value = texto
  await el.trigger('input')
}

/** Segundo argumento (`automatico`) de cada emissão. */
const automatico = (w: ReturnType<typeof montar>['wrapper']) =>
  (w.emitted('update:modelValue') ?? []).map((e) => (e as [unknown, boolean?])[1])

const emitido = (w: ReturnType<typeof montar>['wrapper']) =>
  (w.emitted('update:modelValue') ?? []).map((e) => (e as [unknown])[0])

/** Chamadas ao `list` feitas pela busca do campo (page_size 20), sem a auto-seleção. */
const buscas = (provider: { list: ReturnType<typeof vi.fn> }) =>
  provider.list.mock.calls.filter((c) => (c[1] as Linha).page_size === 20)

describe('WAutoCompleteFK — seta para baixo abre a lista', () => {
  it('aria-invalid do formulário marca a borda do campo, não só o input', async () => {
    const { wrapper } = montar({ inputAttrs: { 'aria-invalid': 'true' } })
    expect(wrapper.find('input').classes()).toContain('p-invalid')
    await wrapper.setProps({ inputAttrs: {} })
    expect(wrapper.find('input').classes()).not.toContain('p-invalid')
  })

  it('↓ com o painel fechado busca na hora, sem minLength nem debounce', async () => {
    const { wrapper, provider } = montar({ autoSelectSingle: false, minLength: 3 })
    await flushPromises()
    expect(buscas(provider)).toHaveLength(0)

    await input(wrapper).trigger('keydown', { key: 'ArrowDown', code: 'ArrowDown' })
    // Síncrono: nenhum timer avançado, e a query vazia lista os primeiros.
    expect(buscas(provider)).toHaveLength(1)
    expect(buscas(provider)[0][1]).toEqual({ page_size: 20 })
    wrapper.unmount()
  })

  it('↓ não busca com cascata obrigatória vazia', async () => {
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      drilldown: { field: 'unidade', value: null },
    })
    await flushPromises()
    await input(wrapper).trigger('keydown', { key: 'ArrowDown', code: 'ArrowDown' })
    expect(buscas(provider)).toHaveLength(0)
    wrapper.unmount()
  })
})

describe('WAutoCompleteFK — único registro já vem preenchido', () => {
  it('lista com 1 item → seleciona e emite', async () => {
    const { wrapper, provider } = montar({ autoSelectSingle: true }, [{ id: 1, nome: 'Único' }])
    await flushPromises()
    expect(provider.list).toHaveBeenCalledWith('/itens', { page_size: 2 })
    expect(emitido(wrapper)).toEqual([{ id: 1, nome: 'Único' }])
    expect(input(wrapper).element.value).toBe('Único')
    wrapper.unmount()
  })

  it('a auto-seleção emite automatico=true; a escolha manual não', async () => {
    const { wrapper } = montar({ autoSelectSingle: true }, [{ id: 1, nome: 'Único' }])
    await flushPromises()
    expect(automatico(wrapper)).toEqual([true])
    await wrapper.setProps({ modelValue: { id: 1, nome: 'Único' } })
    await wrapper.find('.w-autocompletefk-clear').trigger('click')
    expect(automatico(wrapper)).toEqual([true, undefined])
    wrapper.unmount()
  })

  it('lista com 2 itens → não seleciona', async () => {
    const { wrapper } = montar({ autoSelectSingle: true }, [
      { id: 1, nome: 'A' },
      { id: 2, nome: 'B' },
    ])
    await flushPromises()
    expect(emitido(wrapper)).toEqual([])
    wrapper.unmount()
  })

  it('já há valor → não consulta', async () => {
    const { wrapper, provider } = montar(
      { autoSelectSingle: true, modelValue: { id: 5, nome: 'Fixo' } },
      [{ id: 1, nome: 'Único' }],
    )
    await flushPromises()
    expect(provider.list).not.toHaveBeenCalled()
    expect(emitido(wrapper)).toEqual([])
    wrapper.unmount()
  })

  it('por padrão (opt-in) → não consulta nem seleciona', async () => {
    const { wrapper, provider } = montar({}, [{ id: 1, nome: 'Único' }])
    await flushPromises()
    expect(provider.list).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('multiple → não consulta', async () => {
    const { wrapper, provider } = montar(
      { autoSelectSingle: true, multiple: true, modelValue: [] },
      [{ id: 1, nome: 'Único' }],
    )
    await flushPromises()
    expect(provider.list).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('cascata obrigatória vazia → não consulta; preenchida → seleciona o único filho', async () => {
    const { wrapper, provider } = montar(
      { autoSelectSingle: true, drilldown: { field: 'unidade', value: null } },
      [{ id: 7, nome: 'Filho único' }],
    )
    await flushPromises()
    expect(provider.list).not.toHaveBeenCalled()

    await wrapper.setProps({ drilldown: { field: 'unidade', value: 3 } })
    await flushPromises()
    expect(provider.list).toHaveBeenCalledWith('/itens', { page_size: 2, unidade: 3 })
    expect(emitido(wrapper)).toEqual([{ id: 7, nome: 'Filho único' }])
    wrapper.unmount()
  })

  it('limpar o campo não redispara a auto-seleção', async () => {
    const { wrapper, provider } = montar({ autoSelectSingle: true }, [{ id: 1, nome: 'Único' }])
    await flushPromises()
    expect(emitido(wrapper)).toHaveLength(1)
    await wrapper.setProps({ modelValue: { id: 1, nome: 'Único' } })

    await wrapper.find('.w-autocompletefk-clear').trigger('click')
    await wrapper.setProps({ modelValue: null })
    await flushPromises()
    expect(provider.list).toHaveBeenCalledTimes(1)
    expect(emitido(wrapper)).toEqual([{ id: 1, nome: 'Único' }, null])
    wrapper.unmount()
  })
})

describe('WAutoCompleteFK — Enter sem correspondência abre o cadastro', () => {
  it('texto novo + canCreate → abre o form com o nome preenchido; salvar seleciona', async () => {
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      canCreate: true,
      crudFields: campos,
    })
    await flushPromises()

    await digitar(wrapper, 'Milho safrinha')
    expect(wrapper.find('.w-autocompletefk').attributes('data-kbd-hold')).toBe('true')

    const evento = { key: 'Enter', code: 'Enter' }
    await input(wrapper).trigger('keydown', evento)
    await flushPromises()

    // Buscou o texto na hora (sem esperar o debounce) e não achou nada.
    expect(buscas(provider)[0][1]).toEqual({ page_size: 20, search: 'Milho safrinha' })
    const form = wrapper.findComponent(WCrudFormDialog)
    expect(form.props('visible')).toBe(true)
    expect(form.props('isEditing')).toBe(false)
    expect((form.props('formData') as Linha).nome).toBe('Milho safrinha')

    form.vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith('/itens', { codigo: null, nome: 'Milho safrinha' })
    expect(wrapper.findComponent(WCrudFormDialog).props('visible')).toBe(false)
    expect(emitido(wrapper).at(-1)).toEqual({ id: 99, codigo: null, nome: 'Milho safrinha' })
    expect(wrapper.find('.w-autocompletefk').attributes('data-kbd-hold')).toBeUndefined()
    wrapper.unmount()
  })

  it('o cadastro embutido segue a tela da entidade: colunas, largura, títulos e payload', async () => {
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      canCreate: true,
      // o MESMO objeto que a tela da entidade passa ao useCrudManager
      crud: {
        form: campos,
        formColumns: 4,
        dialogWidth: '640px',
        labels: { createTitle: 'Novo item', successCreate: 'Item cadastrado' },
        createDefaults: () => ({ unidade: 7 }),
        transformPayload: (payload: Record<string, unknown>, isEditing: boolean) => ({
          ...payload,
          nome: `${payload.nome}!`,
          isEditing,
        }),
      },
    })
    await flushPromises()
    await digitar(wrapper, 'Soja')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()

    const form = wrapper.findComponent(WCrudFormDialog)
    expect(form.props('title')).toBe('Novo item')
    expect(form.props('formColumns')).toBe(4)
    expect(form.props('width')).toBe('640px')

    form.vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith('/itens', {
      codigo: null,
      nome: 'Soja!',
      unidade: 7,
      isEditing: false,
    })
    wrapper.unmount()
  })

  it('o cadastro abre com o pai da cascata no campo de mesmo nome; salvar grava o id', async () => {
    const herbicidas = { id: 3, nome: 'Herbicidas' }
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      canCreate: true,
      drilldown: { field: 'grupo', value: herbicidas },
      crudFields: [{ field: 'grupo', label: 'Grupo', type: 'fk', endpoint: '/grupos' }, ...campos],
    })
    await flushPromises()
    await digitar(wrapper, 'Pós-emergentes')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()

    const form = wrapper.findComponent(WCrudFormDialog)
    expect((form.props('formData') as Linha).grupo).toEqual(herbicidas)

    form.vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith('/itens', {
      grupo: 3,
      codigo: null,
      nome: 'Pós-emergentes',
    })
    wrapper.unmount()
  })

  it('pai da cascata sem campo no form não entra no form (só no save)', async () => {
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      canCreate: true,
      drilldown: { field: 'unidade', value: 5 },
      crudFields: campos,
    })
    await flushPromises()
    await digitar(wrapper, 'Talhão 9')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()

    const form = wrapper.findComponent(WCrudFormDialog)
    expect(form.props('formData') as Linha).not.toHaveProperty('unidade')
    form.vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith('/itens', { codigo: null, nome: 'Talhão 9', unidade: 5 })
    wrapper.unmount()
  })

  it('com sugestões, Enter não abre o cadastro', async () => {
    const { wrapper, provider } = montar(
      { autoSelectSingle: false, canCreate: true, crudFields: campos },
      [{ id: 1, nome: 'Milho' }],
    )
    await flushPromises()
    await digitar(wrapper, 'Mil')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()
    expect(buscas(provider)).toHaveLength(1)
    expect(wrapper.findComponent(WCrudFormDialog).props('visible')).toBe(false)
    wrapper.unmount()
  })

  it('sem cadastro permitido, Enter não segura nem abre nada', async () => {
    const { wrapper, provider } = montar({ autoSelectSingle: false, canCreate: false })
    await flushPromises()
    await digitar(wrapper, 'Novo')
    expect(wrapper.find('.w-autocompletefk').attributes('data-kbd-hold')).toBeUndefined()
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()
    expect(buscas(provider)).toHaveLength(0)
    expect(wrapper.findComponent(WCrudFormDialog).exists()).toBe(false)
    wrapper.unmount()
  })

  it('extras.fields da busca inline habilita o cadastro (sem abrir o modal)', async () => {
    const { wrapper, provider } = montar({ autoSelectSingle: false })
    provider.list.mockResolvedValue({
      ...lista([]),
      extras: { fields: [{ name: 'nome', label: 'Nome', type: 'string' }] },
    })
    await flushPromises()
    // Sem fields ainda, Enter não é cadastro; ↓ busca e traz o `extras.fields`.
    await digitar(wrapper, 'Inédito')
    expect(wrapper.find('.w-autocompletefk').attributes('data-kbd-hold')).toBeUndefined()
    await input(wrapper).trigger('keydown', { key: 'ArrowDown', code: 'ArrowDown' })
    await flushPromises()
    expect(wrapper.find('.w-autocompletefk').attributes('data-kbd-hold')).toBe('true')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()
    const form = wrapper.findComponent(WCrudFormDialog)
    expect(form.props('visible')).toBe(true)
    expect((form.props('formData') as Linha).nome).toBe('Inédito')
    wrapper.unmount()
  })
})

describe('WAutoCompleteFK — destino da gravação do cadastro embutido', () => {
  const item = { id: 5, codigo: 1, nome: 'Milho' }

  async function abrirModal(props: Record<string, unknown>) {
    const ctx = montar({ autoSelectSingle: false, canCreate: true, ...props }, [item])
    await flushPromises()
    await ctx.wrapper.find('.w-autocompletefk-trigger').trigger('click')
    await flushPromises()
    return ctx
  }

  it.each([
    ['crud.endpoint existe', { crud: { form: campos, endpoint: '/cadastro' } }, '/cadastro'],
    ['crud.endpoint omitido', { crud: { form: campos } }, '/itens'],
  ])('create, update e delete vão para o destino certo (%s)', async (_n, props, esperado) => {
    const { wrapper, provider } = await abrirModal(props)
    provider.update.mockResolvedValue({ data: item })

    // update: editar a linha do modal e salvar
    await wrapper.find('button[aria-label="Editar"]').trigger('click')
    wrapper.findComponent(WCrudFormDialog).vm.$emit('save')
    await flushPromises()
    expect(provider.update).toHaveBeenCalledWith(esperado, 5, expect.any(Object))

    // delete
    await wrapper.find('button[aria-label="Excluir"]').trigger('click')
    await flushPromises()
    expect(provider.delete).toHaveBeenCalledWith(esperado, 5)

    // create pelo botão Novo do modal
    const novo = wrapper.findAll('button').find((b) => b.text() === 'Novo')!
    await novo.trigger('click')
    wrapper.findComponent(WCrudFormDialog).vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith(esperado, expect.any(Object))
    // a leitura continua no endpoint do campo
    expect(provider.list.mock.calls.every((c) => c[0] === '/itens')).toBe(true)
    wrapper.unmount()
  })

  it('create com dependsOn semeia o pai e grava em crud.endpoint', async () => {
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      canCreate: true,
      crud: { form: campos, endpoint: '/cadastro' },
      drilldown: { field: 'produto', value: 7 },
    })
    await flushPromises()
    await digitar(wrapper, 'Lote A')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()
    wrapper.findComponent(WCrudFormDialog).vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith(
      '/cadastro',
      expect.objectContaining({ nome: 'Lote A', produto: 7 }),
    )
    wrapper.unmount()
  })
})

describe('WAutoCompleteFK — cadastro embutido com campo obrigatório', () => {
  it('com o required vazio não chama provider.create e mostra o erro no campo', async () => {
    const obrigatorios: FieldDef[] = [
      { field: 'nome', label: 'Nome', type: 'text', required: true },
    ]
    const { wrapper, provider } = montar({
      autoSelectSingle: false,
      canCreate: true,
      crudFields: obrigatorios,
    })
    await flushPromises()
    await wrapper.find('.w-autocompletefk-trigger').trigger('click')
    await flushPromises()
    const novo = wrapper.findAll('button').find((b) => b.text() === 'Novo')!
    await novo.trigger('click')
    // submit do form real: é o diálogo que valida o required antes de emitir `save`
    await wrapper.findComponent(WCrudFormDialog).find('form').trigger('submit')
    await flushPromises()
    expect(provider.create).not.toHaveBeenCalled()
    expect(wrapper.findComponent(WCrudFormDialog).text()).toMatch(/obrigat/i)
    wrapper.unmount()
  })
})

describe('WAutoCompleteFK — slot after-fields no cadastro embutido', () => {
  it('a tela põe conteúdo abaixo dos campos e escreve no form pelo setFormField', async () => {
    const { wrapper, provider } = montar(
      { autoSelectSingle: false, canCreate: true, crudFields: campos },
      [],
      {
        'after-fields': `<template #after-fields="{ formData, isEditing, setFormField }">
          <button class="extra" :data-editing="String(isEditing)" @click="setFormField('codigo', 7)">
            {{ formData.nome }}
          </button>
        </template>`,
      },
    )
    await flushPromises()
    await digitar(wrapper, 'Pluviômetro sede')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()

    const extra = document.body.querySelector<HTMLButtonElement>('.extra')
    expect(extra?.textContent?.trim()).toBe('Pluviômetro sede')
    expect(extra?.dataset.editing).toBe('false')
    extra!.click()
    await flushPromises()

    wrapper.findComponent(WCrudFormDialog).vm.$emit('save')
    await flushPromises()
    expect(provider.create).toHaveBeenCalledWith('/itens', { codigo: 7, nome: 'Pluviômetro sede' })
    wrapper.unmount()
  })

  it('sem o slot, nada extra é renderizado no form', async () => {
    const { wrapper } = montar({ autoSelectSingle: false, canCreate: true, crudFields: campos })
    await flushPromises()
    await digitar(wrapper, 'Outro')
    await input(wrapper).trigger('keydown', { key: 'Enter', code: 'Enter' })
    await flushPromises()
    expect(wrapper.findComponent(WCrudFormDialog).props('visible')).toBe(true)
    expect(document.body.querySelector('.extra')).toBeNull()
    wrapper.unmount()
  })
})
