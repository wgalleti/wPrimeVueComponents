// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import WStackDialog from './WStackDialog.vue'

const stack = [
  { id: 1, label: 'Marina Souza' },
  { id: 2, label: 'Cobrança de maio' },
]

async function montar(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const w = mount(WStackDialog, {
    props: { visible: true, stack, ...props },
    slots: { default: '<p class="corpo">ficha</p>', ...slots },
    global: { plugins: [PrimeVue], stubs: { transition: false } },
    attachTo: document.body,
  })
  await flushPromises()
  return w
}
const esc = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
const q = (s: string) => document.body.querySelector<HTMLElement>(s)

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('WStackDialog', () => {
  it('renderiza título do topo, corpo, abas e rodapé nas áreas', async () => {
    await montar({}, { tabs: '<i class="aba">a</i>', footer: '<b class="rodape">ok</b>' })
    expect(q('.w-stack-dialog__title')?.textContent).toBe('Cobrança de maio')
    expect(q('.w-stack-dialog__body .corpo')).not.toBeNull()
    expect(q('.w-stack-dialog__tabs .aba')).not.toBeNull()
    expect(q('.w-stack-dialog__footer .rodape')).not.toBeNull()
  })

  it('sem abas nem rodapé não renderiza as áreas', async () => {
    await montar()
    expect(q('.w-stack-dialog__tabs')).toBeNull()
    expect(q('.w-stack-dialog__footer')).toBeNull()
  })

  it('voltar aparece só com mais de um nível e emite navigate(index-1)', async () => {
    const w = await montar()
    const voltar = q('.w-stack-dialog__back')
    expect(voltar?.textContent).toContain('Voltar para Marina Souza')
    voltar?.click()
    expect(w.emitted('navigate')).toEqual([[0]])
    expect(w.emitted('close')).toBeUndefined()
  })

  it('com um nível não há voltar', async () => {
    await montar({ stack: [stack[0]] })
    expect(q('.w-stack-dialog__back')).toBeNull()
  })

  it('Esc desfaz um nível; no primeiro nível fecha', async () => {
    const w = await montar()
    esc()
    expect(w.emitted('navigate')).toEqual([[0]])
    expect(w.emitted('close')).toBeUndefined()
    await w.setProps({ stack: [stack[0]] })
    esc()
    expect(w.emitted('close')).toHaveLength(1)
    expect(w.emitted('update:visible')?.[0]).toEqual([false])
  })

  it('o X fecha tudo, mesmo com vários níveis', async () => {
    const w = await montar()
    q('.w-stack-dialog__close')?.click()
    expect(w.emitted('close')).toHaveLength(1)
    expect(w.emitted('update:visible')?.[0]).toEqual([false])
    expect(w.emitted('navigate')).toBeUndefined()
  })
})
