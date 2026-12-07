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

  describe('compactSearch', () => {
    it('a doca ganha a classe de largura intrínseca só com a prop', () => {
      expect(mount(WDock).classes()).not.toContain('w-dock--compact')
      expect(mount(WDock, { props: { compactSearch: true } }).classes()).toContain('w-dock--compact')
    })

    it('recolhido não reserva o texto; expandir mostra o campo', async () => {
      const w = mount(WDock, { props: { compactSearch: true } })
      const cmd = w.find('.w-dock__command')
      expect(cmd.classes()).not.toContain('is-open')
      expect(w.find('.w-dock__reveal').attributes('aria-hidden')).toBe('true')
      await cmd.trigger('focus')
      expect(cmd.classes()).toContain('is-open')
      await cmd.trigger('blur')
      expect(cmd.classes()).not.toContain('is-open')
    })

    it('sem a prop o padrão não muda: sem classe compacta nem aria-label', () => {
      const cmd = mount(WDock, { props: { shortcut: 'Ctrl K' } }).find('.w-dock__command')
      expect(cmd.classes()).not.toContain('w-dock__command--compact')
      expect(cmd.attributes('aria-label')).toBeUndefined()
      expect(cmd.attributes('title')).toBeUndefined()
    })

    it('recolhido: só o ícone, com aria-label e atalho no title', () => {
      const cmd = mount(WDock, { props: { compactSearch: true, shortcut: 'Ctrl K' } }).find(
        '.w-dock__command',
      )
      expect(cmd.classes()).toContain('w-dock__command--compact')
      expect(cmd.classes()).not.toContain('is-open')
      expect(cmd.attributes('aria-label')).toBe('Para onde você quer ir? (Ctrl K)')
      expect(cmd.attributes('title')).toBe('Para onde você quer ir? (Ctrl K)')
    })

    it('expande no foco e no clique, e recolhe ao sair', async () => {
      const w = mount(WDock, { props: { compactSearch: true } })
      const cmd = w.find('.w-dock__command')
      await cmd.trigger('focus')
      expect(cmd.classes()).toContain('is-open')
      await cmd.trigger('blur')
      expect(cmd.classes()).not.toContain('is-open')
      await cmd.trigger('click')
      expect(cmd.classes()).toContain('is-open')
      expect(w.emitted('command')).toHaveLength(1)
      await cmd.trigger('pointerleave')
      expect(cmd.classes()).not.toContain('is-open')
    })

    it('as ações do slot context seguem visíveis com a busca recolhida', () => {
      const w = mount(WDock, {
        props: { compactSearch: true },
        slots: { context: '<b class="n">3</b>' },
      })
      expect(w.find('.w-dock__context .n').exists()).toBe(true)
    })
  })
})
