// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WResourceTimeline from './WResourceTimeline.vue'

const d = (h: number, m = 0) => new Date(2026, 11, 7, h, m)
const resources = [
  { id: 'a', label: 'Tatame 1' },
  { id: 'b', label: 'Tatame 2' },
]
const events = [
  { id: 1, resourceId: 'a', start: d(8), end: d(10), title: 'Adulto', state: 'done' as const },
  { id: 2, resourceId: 'a', start: d(9), end: d(11), title: 'Sobreposto' },
  { id: 3, resourceId: 'b', start: d(12), end: d(14), title: 'Kids' },
]
const base = { resources, events, from: d(6), to: d(14), now: d(10) }

describe('WResourceTimeline', () => {
  it('posiciona o bloco pela régua (08h–10h de 06h–14h)', () => {
    const w = mount(WResourceTimeline, { props: base })
    const adulto = w.findAll('.w-resource-timeline__event')[0]
    expect(adulto.attributes('style')).toContain('--w-tl-left: 25%')
    expect(adulto.attributes('style')).toContain('--w-tl-span: 25%')
    expect(adulto.classes()).toContain('w-resource-timeline__event--done')
  })

  it('blocos sobrepostos no mesmo recurso descem de faixa', () => {
    const w = mount(WResourceTimeline, { props: base })
    const [a, sobreposto, kids] = w.findAll('.w-resource-timeline__event')
    expect(a.attributes('style')).toContain('--w-tl-lane: 1')
    expect(sobreposto.attributes('style')).toContain('--w-tl-lane: 2')
    expect(kids.attributes('style')).toContain('--w-tl-lane: 1')
  })

  it('bloco curto ganha largura mínima e o nome completo no title', () => {
    const curto = [{ id: 9, resourceId: 'a', start: d(8), end: d(8, 15), title: 'Judô' }]
    const w = mount(WResourceTimeline, { props: { ...base, events: curto } })
    const bloco = w.find('.w-resource-timeline__event')
    expect(bloco.attributes('style')).toContain('--w-tl-span: 12%')
    expect(bloco.attributes('title')).toBe('Judô, Tatame 1, 08:00 às 08:15')
  })

  it('o bloco é um botão com nome completo e emite select', async () => {
    const w = mount(WResourceTimeline, { props: base })
    const bloco = w.findAll('.w-resource-timeline__event')[2]
    expect(bloco.element.tagName).toBe('BUTTON')
    expect(bloco.attributes('aria-label')).toMatch(/^Kids, Tatame 2, 12:00 às 14:00$/)
    await bloco.trigger('click')
    expect(w.emitted('select')?.[0][0]).toMatchObject({ id: 3, title: 'Kids' })
  })

  it('desenha a linha do agora só dentro da régua e a região é rolável com nome', () => {
    const w = mount(WResourceTimeline, { props: base })
    expect(w.attributes('role')).toBe('region')
    expect(w.attributes('tabindex')).toBe('0')
    expect(w.findAll('.w-resource-timeline__now')).toHaveLength(2)
    const fora = mount(WResourceTimeline, { props: { ...base, now: d(20) } })
    expect(fora.find('.w-resource-timeline__now').exists()).toBe(false)
  })

  it('sem recursos mostra o texto vazio, sem grade', () => {
    const w = mount(WResourceTimeline, { props: { ...base, resources: [], events: [] } })
    expect(w.find('.w-resource-timeline__empty').text()).toBe('Nada para mostrar')
    expect(w.find('.w-resource-timeline__plane').exists()).toBe(false)
  })

  it('o slot event troca o conteúdo do bloco', () => {
    const w = mount(WResourceTimeline, {
      props: base,
      slots: {
        event: '<template #event="{ event }"><b class="x">{{ event.title }}!</b></template>',
      },
    })
    expect(w.find('.x').text()).toBe('Adulto!')
  })
})
