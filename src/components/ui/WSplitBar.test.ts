// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WSplitBar from './WSplitBar.vue'

const segments = [
  { value: 18, tone: 'success' as const, label: 'presentes' },
  { value: 4, tone: 'hatched' as const, label: 'faltas' },
]

describe('WSplitBar', () => {
  it('cada trecho leva o valor como proporção e o tom como classe', () => {
    const w = mount(WSplitBar, { props: { segments } })
    const trechos = w.findAll('.w-split-bar__segment')
    expect(trechos).toHaveLength(2)
    expect(trechos[0].attributes('style')).toContain('--w-split-v: 18')
    expect(trechos[1].attributes('style')).toContain('--w-split-v: 4')
    expect(trechos[1].classes()).toContain('w-viz-tone--hatched')
  })

  it('descreve a soma para leitor de tela', () => {
    const w = mount(WSplitBar, { props: { segments, label: 'Chamada' } })
    expect(w.attributes('role')).toBe('img')
    expect(w.attributes('aria-label')).toBe('Chamada: 18 presentes, 4 faltas')
  })

  it('trecho zerado não ocupa espaço e tudo zero vira "sem dados"', () => {
    const w = mount(WSplitBar, {
      props: { segments: [{ value: 0, label: 'faltas' }, { value: 3, label: 'presentes' }] },
    })
    expect(w.findAll('.w-split-bar__segment')).toHaveLength(1)
    const vazio = mount(WSplitBar, { props: { segments: [{ value: 0, label: 'x' }] } })
    expect(vazio.findAll('.w-split-bar__segment')).toHaveLength(0)
    expect(vazio.attributes('aria-label')).toBe('sem dados')
  })
})
