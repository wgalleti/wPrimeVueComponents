// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import WCountUp from './WCountUp.vue'

const norm = (s: string) => s.replace(/[\u00A0\u202F]/g, ' ')

function movimento(reduzido: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduzido && q.includes('prefers-reduced-motion'),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('WCountUp', () => {
  it('conta do zero até o valor com timers falsos', async () => {
    vi.useFakeTimers()
    movimento(false)
    const w = mount(WCountUp, { props: { value: 100, duration: 1000 } })
    expect(w.find('.w-count-up__live').text()).toBe('0')
    await vi.advanceTimersByTimeAsync(500)
    const meio = Number(w.find('.w-count-up__live').text())
    expect(meio).toBeGreaterThan(0)
    expect(meio).toBeLessThan(100)
    await vi.advanceTimersByTimeAsync(600)
    expect(w.find('.w-count-up__live').text()).toBe('100')
  })

  it('movimento reduzido pula para o final', () => {
    movimento(true)
    const w = mount(WCountUp, { props: { value: 1284 } })
    expect(norm(w.find('.w-count-up__live').text())).toBe('1.284')
  })

  it('o valor final está sempre no texto lido e o contador fica aria-hidden', () => {
    vi.useFakeTimers()
    movimento(false)
    const w = mount(WCountUp, { props: { value: 42, format: (n: number) => `${Math.round(n)}%` } })
    expect(w.find('.w-count-up__final').text()).toBe('42%')
    expect(w.find('.w-count-up__final').attributes('aria-hidden')).toBeUndefined()
    expect(w.find('.w-count-up__live').attributes('aria-hidden')).toBe('true')
  })

  it('um novo value parte de onde está', async () => {
    vi.useFakeTimers()
    movimento(true)
    const w = mount(WCountUp, { props: { value: 10 } })
    await w.setProps({ value: 20 })
    expect(w.find('.w-count-up__live').text()).toBe('20')
  })
})
