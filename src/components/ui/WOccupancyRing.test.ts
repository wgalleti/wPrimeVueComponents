// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WOccupancyRing from './WOccupancyRing.vue'

const arco = (w: ReturnType<typeof mount>) =>
  w.find('.w-occupancy-ring__arc').attributes('stroke-dasharray')

describe('WOccupancyRing', () => {
  it('descreve "18 de 24" como imagem com nome', () => {
    const w = mount(WOccupancyRing, { props: { value: 18, total: 24, label: 'Turma Kids' } })
    expect(w.attributes('role')).toBe('img')
    expect(w.attributes('aria-label')).toBe('Turma Kids: 18 de 24')
    expect(arco(w)).toBe('75 100')
  })

  it('acima de 100% trava o arco, vira perigo e diz o número real', () => {
    const w = mount(WOccupancyRing, { props: { value: 26, total: 24 } })
    expect(arco(w)).toBe('100 100')
    expect(w.classes()).toContain('w-viz-tone--danger')
    expect(w.classes()).toContain('w-occupancy-ring--over')
    expect(w.attributes('aria-label')).toBe('26 de 24')
  })

  it('total 0 não divide por zero: arco vazio', () => {
    const w = mount(WOccupancyRing, { props: { value: 0, total: 0 } })
    expect(arco(w)).toBe('0 100')
    expect(w.classes()).not.toContain('w-occupancy-ring--over')
  })

  it('severity explícita vence e o slot ocupa o centro', () => {
    const w = mount(WOccupancyRing, {
      props: { value: 5, total: 10, severity: 'success' },
      slots: { default: '<b class="c">5/10</b>' },
    })
    expect(w.classes()).toContain('w-viz-tone--success')
    expect(w.find('.c').text()).toBe('5/10')
  })
})
