// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WQuestionCard from './WQuestionCard.vue'

const base = { title: 'Turma Kids', question: 'Segunda · 18h' }

describe('WQuestionCard', () => {
  it('é uma section nomeada pelo título, estática e fora do Tab', () => {
    const w = mount(WQuestionCard, { props: base, slots: { default: '<p class="c">corpo</p>' } })
    expect(w.element.tagName).toBe('SECTION')
    const titulo = w.find('.w-question-card__title')
    expect(titulo.element.tagName).toBe('H3')
    expect(w.attributes('aria-labelledby')).toBe(titulo.attributes('id'))
    expect(w.find('.w-question-card__question').text()).toBe('Segunda · 18h')
    expect(w.attributes('tabindex')).toBeUndefined()
    expect(w.find('.c').exists()).toBe(true)
  })

  it('cada tom vira uma classe e headingLevel troca a tag do título', () => {
    for (const tone of ['default', 'dark', 'soft', 'highlight'] as const) {
      expect(mount(WQuestionCard, { props: { ...base, tone } }).classes()).toContain(
        `w-question-card--${tone}`,
      )
    }
    const w = mount(WQuestionCard, { props: { ...base, headingLevel: 2 } })
    expect(w.find('.w-question-card__title').element.tagName).toBe('H2')
  })

  it('com @click vira botão de teclado e emite no Enter', async () => {
    const calls: unknown[] = []
    const w = mount(WQuestionCard, { props: base, attrs: { onClick: (e: unknown) => calls.push(e) } })
    expect(w.attributes('role')).toBe('button')
    expect(w.attributes('tabindex')).toBe('0')
    expect(w.classes()).toContain('w-question-card--interactive')
    await w.trigger('keydown', { key: 'Enter' })
    expect(calls).toHaveLength(1)
  })

  it('actions e aside entram nos seus lugares', () => {
    const w = mount(WQuestionCard, {
      props: base,
      slots: { actions: '<button class="a">Abrir</button>', aside: '<i class="s" />' },
    })
    expect(w.find('.w-question-card__actions .a').exists()).toBe(true)
    expect(w.find('.w-question-card__aside .s').exists()).toBe(true)
  })
})
