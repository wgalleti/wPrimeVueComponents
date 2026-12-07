// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WFrequencyDots from './WFrequencyDots.vue'

const values = ['present', 'present', 'missed', 'canceled', null, 'present'] as const

describe('WFrequencyDots', () => {
  it('um ponto por ocorrência, com a forma de cada estado', () => {
    const w = mount(WFrequencyDots, { props: { values: [...values] } })
    const pontos = w.findAll('.w-frequency-dots__dot')
    expect(pontos).toHaveLength(6)
    expect(pontos.map((p) => p.classes()[1])).toEqual([
      'w-frequency-dots__dot--present',
      'w-frequency-dots__dot--present',
      'w-frequency-dots__dot--missed',
      'w-frequency-dots__dot--canceled',
      'w-frequency-dots__dot--pending',
      'w-frequency-dots__dot--present',
    ])
  })

  it('conta presenças só sobre o que valeu (sem canceladas nem futuras)', () => {
    const w = mount(WFrequencyDots, { props: { values: [...values], label: 'Maio' } })
    expect(w.attributes('role')).toBe('img')
    expect(w.attributes('aria-label')).toBe('Maio: 3 de 4 aulas')
  })

  it('columns monta a grade; sem ocorrência diz 0 de 0', () => {
    const grade = mount(WFrequencyDots, { props: { values: ['present'], columns: 7 } })
    expect(grade.classes()).toContain('w-frequency-dots--grid')
    expect(grade.attributes('style')).toContain('--w-dots-cols: 7')
    expect(mount(WFrequencyDots, { props: { values: [] } }).attributes('aria-label')).toBe(
      '0 de 0 aulas',
    )
  })
})
