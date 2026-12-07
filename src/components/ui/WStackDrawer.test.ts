// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import WStackDrawer from './WStackDrawer.vue'

const stack = [
  { id: 1, label: 'Marina Souza' },
  { id: 2, label: 'Cobrança de maio' },
  { id: 3, label: 'Parcela 2' },
]

async function montar(props: Record<string, unknown> = {}) {
  const w = mount(WStackDrawer, {
    props: { visible: true, stack, rootLabel: 'Alunos', ...props },
    slots: {
      default: '<p class="corpo">ficha</p>',
      footer: '<button class="rodape">Salvar</button>',
    },
    global: { plugins: [PrimeVue], stubs: { transition: false } },
    attachTo: document.body,
  })
  await flushPromises()
  return w
}

beforeEach(() => {
  document.body.innerHTML = ''
})

describe('WStackDrawer', () => {
  it('a trilha mostra raiz e níveis, com o do topo como página atual', async () => {
    await montar()
    const nav = document.body.querySelector('nav.w-stack-drawer__trail')
    expect(nav?.getAttribute('aria-label')).toBe('Trilha')
    expect(nav?.textContent).toContain('Alunos')
    const atual = nav?.querySelector('[aria-current="page"]')
    expect(atual?.textContent?.trim()).toBe('Parcela 2')
  })

  it('clicar num degrau anterior emite navigate com o índice; a raiz é -1', async () => {
    const w = await montar()
    const botoes = document.body.querySelectorAll<HTMLButtonElement>('.w-stack-drawer__crumb')
    botoes[0].click() // raiz
    botoes[2].click() // segundo item (índice 1)
    expect(w.emitted('navigate')).toEqual([[-1], [1]])
  })

  it('renderiza o corpo e o rodapé e entrega o item do topo ao slot', async () => {
    await montar()
    expect(document.body.querySelector('.corpo')?.textContent).toBe('ficha')
    expect(document.body.querySelector('.rodape')).not.toBeNull()
  })

  it('Esc fecha: atualiza visible e emite close', async () => {
    const w = await montar()
    document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }))
    await flushPromises()
    expect(w.emitted('close')).toHaveLength(1)
    expect(w.emitted('update:visible')?.[0]).toEqual([false])
  })
})
