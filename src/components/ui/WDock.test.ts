// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WDock from './WDock.vue'

describe('WDock', () => {
  it('é uma barra de ferramentas com nome', () => {
    const w = mount(WDock)
    expect(w.attributes('role')).toBe('toolbar')
    expect(w.attributes('aria-label')).toBe('Barra de comando')
  })

  it('command e menu emitem no clique de cada botão', async () => {
    const w = mount(WDock, { props: { shortcut: 'Ctrl K' } })
    await w.find('.w-dock__command').trigger('click')
    await w.find('.w-dock__menu').trigger('click')
    expect(w.emitted('command')).toHaveLength(1)
    expect(w.emitted('menu')).toHaveLength(1)
    expect(w.find('.w-dock__menu').attributes('aria-label')).toBe('Abrir menu')
    expect(w.find('.w-dock__shortcut').text()).toBe('Ctrl K')
  })

  it('o slot context entra numa região aria-live polite', () => {
    const w = mount(WDock, { slots: { context: '<b class="n">18</b> presentes' } })
    const ctx = w.find('.w-dock__context')
    expect(ctx.attributes('aria-live')).toBe('polite')
    expect(ctx.find('.n').text()).toBe('18')
  })

  it('sem contexto não renderiza a região', () => {
    expect(mount(WDock).find('.w-dock__context').exists()).toBe(false)
  })
})
