import { onScopeDispose, readonly, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

export interface UseCountUpOptions {
  /** Duração da contagem em ms. Padrão: 800. */
  duration?: number
  /** Valor de partida da primeira contagem. Padrão: 0. */
  from?: number
}

const reduzido = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const suave = (t: number) => 1 - (1 - t) ** 3 // easeOutCubic: assenta no fim

/**
 * Número que conta até o alvo. Devolve o valor corrente (`Ref` só leitura): a cada mudança de
 * `target` ele parte de onde está e chega no novo valor. Com `prefers-reduced-motion: reduce`,
 * sem `window` (SSR) ou com `duration <= 0`, pula direto para o valor final.
 */
export function useCountUp(target: MaybeRefOrGetter<number>, options: UseCountUpOptions = {}) {
  const alvo = () => toValue(target)
  const atual = ref(alvo())
  let quadro = 0

  const parar = () => {
    if (quadro) cancelAnimationFrame(quadro)
    quadro = 0
  }

  function contar(de: number, para: number) {
    parar()
    const duracao = options.duration ?? 800
    if (reduzido() || duracao <= 0 || typeof requestAnimationFrame !== 'function' || de === para) {
      atual.value = para
      return
    }
    const inicio = performance.now()
    const passo = () => {
      const t = Math.min(1, (performance.now() - inicio) / duracao)
      atual.value = t >= 1 ? para : de + (para - de) * suave(t)
      quadro = t >= 1 ? 0 : requestAnimationFrame(passo)
    }
    atual.value = de
    quadro = requestAnimationFrame(passo)
  }

  contar(options.from ?? 0, alvo())
  watch(alvo, (novo) => contar(atual.value, novo))
  onScopeDispose(parar)

  return readonly(atual)
}
